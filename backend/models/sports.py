import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Integer, Float, JSON
from sqlalchemy.orm import relationship
from database import Base

class WearableActivity(Base):
    __tablename__ = "wearable_activities"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    file_name = Column(String(255), nullable=False)
    activity_type = Column(String(50), default="run")  # 'run', 'walk', 'cycle', 'sports'
    duration_seconds = Column(Float, default=0.0)
    distance_meters = Column(Float, default=0.0)
    
    # Core cardio telemetry
    avg_heart_rate = Column(Float, nullable=True)
    max_heart_rate = Column(Float, nullable=True)
    vo2_max_estimated = Column(Float, nullable=True)
    
    # Detailed time-series data: [{ "time": 0, "hr": 140, "speed": 3.2, "lat": 18.5, "lon": 73.8, "ele": 560 }]
    time_series_telemetry = Column(JSON, nullable=True)
    
    recorded_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    student = relationship("User", back_populates="wearable_activities")

class PoseVideoAssessment(Base):
    __tablename__ = "pose_video_assessments"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    video_url = Column(String(1024), nullable=False)
    movement_type = Column(String(50), nullable=False)  # 'squat', 'pushup', 'gait', 'jump'
    rep_count = Column(Integer, default=0)
    form_score = Column(Float, default=100.0)  # Biomechanical score 0-100
    
    # Detailed joint angles and posture errors recorded over time
    # Format: { "knee_flexion_min": 78.5, "spine_straightness": "stable", "reps_angles": [...] }
    feedback_metrics = Column(JSON, nullable=True)
    
    recorded_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    student = relationship("User", back_populates="pose_videos")

class SportMetric(Base):
    __tablename__ = "sport_metrics"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    sport_name = Column(String(100), nullable=False)    # 'Running', 'Cricket', 'Kabaddi', 'Yoga', 'General Fitness'
    metric_type = Column(String(100), nullable=False)   # 'Speed', 'Stamina', 'Flexibility', 'Strength', 'Skill'
    score = Column(Float, nullable=False)              # Raw metric score (e.g. 100m sprint: 14.5s; Sit & Reach: 18cm)
    
    percentile_rank = Column(Float, nullable=True)      # Compared with Indian Khelo India age/gender benchmarks
    recorded_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    student = relationship("User", back_populates="sports_metrics")
