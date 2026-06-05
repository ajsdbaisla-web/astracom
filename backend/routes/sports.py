from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Dict, Any, List
from database import get_db
from models import User, SportMetric, WearableActivity, PoseVideoAssessment
from schemas import ManualSportMetricSubmit
from services.sports import SportsAnalyticsService

router = APIRouter(prefix="/sports", tags=["Sports Ingestion & Kinematics"])
sports_service = SportsAnalyticsService()

@router.post("/metrics/manual", status_code=status.HTTP_201_CREATED)
def submit_manual_sports_metrics(data: ManualSportMetricSubmit, db: Session = Depends(get_db)):
    """Logs raw field tests and computes Khelo India percentiles based on age and gender."""
    student = db.query(User).filter(User.id == data.student_id, User.role == "Student").first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found.")

    # Calculate student age
    age = 15  # Default fallback
    if student.birth_date:
        age = datetime.utcnow().year - student.birth_date.year

    # Determine India national fitness percentile rank
    percentile = sports_service.evaluate_khelo_india_percentile(
        gender=student.gender or "Male",
        age_years=age,
        sport_name=data.sport_name,
        metric_type=data.metric_type,
        raw_score=data.score
    )

    new_metric = SportMetric(
        student_id=data.student_id,
        sport_name=data.sport_name,
        metric_type=data.metric_type,
        score=data.score,
        percentile_rank=percentile
    )
    
    db.add(new_metric)
    db.commit()
    db.refresh(new_metric)

    return {
        "message": "Manual sports metric logged successfully",
        "id": new_metric.id,
        "calculated_percentile": percentile
    }

@router.post("/wearables/upload")
async def upload_wearable_activity_file(
    student_id: str = Form(...),
    activity_type: str = Form("run"),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Parses binary FIT or XML GPX files from wearable sports devices."""
    student = db.query(User).filter(User.id == student_id, User.role == "Student").first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found.")

    file_bytes = await file.read()
    filename = file.filename.lower()

    # Determine file decoder format
    if filename.endswith(".gpx"):
        parsed_data = sports_service.parse_gpx_file(file_bytes)
        avg_hr = 140.0  # Default estimate for GPS files without heart rates
        max_hr = 165.0
        vo2_max = 42.0
    elif filename.endswith(".fit"):
        parsed_data = sports_service.parse_fit_file(file_bytes)
        avg_hr = parsed_data.get("avg_heart_rate", 140.0)
        max_hr = parsed_data.get("max_heart_rate", 165.0)
        vo2_max = parsed_data.get("vo2_max_estimated", 42.0)
    else:
        raise HTTPException(status_code=400, detail="Unsupported wearable file format. Please upload .fit or .gpx files.")

    # Save activity session details
    activity = WearableActivity(
        student_id=student_id,
        file_name=file.filename,
        activity_type=activity_type,
        duration_seconds=parsed_data.get("duration_seconds", 0.0),
        distance_meters=parsed_data.get("distance_meters", 0.0),
        avg_heart_rate=avg_hr,
        max_heart_rate=max_hr,
        vo2_max_estimated=vo2_max,
        time_series_telemetry=parsed_data.get("telemetry", [])
    )
    
    db.add(activity)
    db.commit()

    return {
        "message": "Wearable activity parsed and saved successfully.",
        "duration_minutes": round(activity.duration_seconds / 60.0, 1),
        "distance_km": round(activity.distance_meters / 1000.0, 2),
        "avg_heart_rate": activity.avg_heart_rate,
        "vo2_max_estimated": activity.vo2_max_estimated
    }

@router.post("/video/pose-assess")
def assess_pose_kinematics(landmarks_data: Dict[str, Any], student_id: str = Form(...), db: Session = Depends(get_db)):
    """Receives landmark JSON sets, computes flexion vectors, and updates joint records."""
    student = db.query(User).filter(User.id == student_id, User.role == "Student").first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found.")

    # Clean coordinate keys to standard integers expected by parser
    formatted_landmarks = {}
    for key, val in landmarks_data.get("landmarks", {}).items():
        try:
            formatted_landmarks[int(key)] = val
        except ValueError:
            continue

    # Execute biomechanical pose evaluation
    evaluation = sports_service.analyze_pose_video_frame(formatted_landmarks)

    if "error" in evaluation:
        raise HTTPException(status_code=400, detail=evaluation["error"])

    # Log pose assessment sample
    pose_entry = PoseVideoAssessment(
        student_id=student_id,
        video_url="/storage/videos/kinematics.mp4",  # Mock storage URL
        movement_type="squat",
        rep_count=1,
        form_score=95.0 if "good" in evaluation.get("form_feedback", "").lower() else 75.0,
        feedback_metrics=evaluation
    )
    db.add(pose_entry)
    db.commit()

    return evaluation

@router.get("/{student_id}/profile")
def get_student_sports_profile(student_id: str, db: Session = Depends(get_db)):
    """Assembles all manual field tests, smartwatch telemetry sessions, and pose feedback."""
    from utils.demo_profiles import demo_sports_profile

    student = db.query(User).filter(User.id == student_id, User.role == "Student").first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found.")

    # Fetch manual fitness metrics
    metrics = db.query(SportMetric).filter(SportMetric.student_id == student_id).all()
    
    # Fetch recent wearable runs
    activities = db.query(WearableActivity).filter(WearableActivity.student_id == student_id).order_by(WearableActivity.recorded_at.desc()).all()
    
    # Fetch pose scores
    poses = db.query(PoseVideoAssessment).filter(PoseVideoAssessment.student_id == student_id).all()

    if not metrics and not activities and not poses:
        return demo_sports_profile(student)

    # Compile scores
    sports_scores = {}
    percentile_ranks = {}
    for m in metrics:
        sports_scores[m.sport_name] = m.score
        percentile_ranks[m.metric_type.lower()] = m.percentile_rank

    demo = demo_sports_profile(student)
    if not sports_scores:
        sports_scores = demo["sports_metrics"]
        percentile_ranks = demo["percentile_ranks"]

    # Prepare latest run statistics for overlay
    latest_telemetry = []
    latest_run_summary = demo["latest_run"]
    if activities:
        latest = activities[0]
        latest_telemetry = latest.time_series_telemetry or []
        latest_run_summary = {
            "file": latest.file_name,
            "dist_km": round(latest.distance_meters / 1000.0, 2),
            "duration_min": round(latest.duration_seconds / 60.0, 1),
            "avg_hr": latest.avg_heart_rate,
            "vo2_max": latest.vo2_max_estimated,
            "recorded_at": latest.recorded_at.isoformat()
        }

    return {
        "student_name": student.name,
        "sports_metrics": sports_scores,
        "percentile_ranks": percentile_ranks,
        "latest_run": latest_run_summary,
        "latest_run_telemetry": latest_telemetry[:100],
        "latest_pose_form_score": poses[-1].form_score if poses else demo["latest_pose_form_score"],
        "latest_pose_feedback": poses[-1].feedback_metrics if poses else demo["latest_pose_feedback"],
        "is_demo_data": not bool(metrics or activities or poses),
    }
