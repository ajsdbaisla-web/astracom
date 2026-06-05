"""Deterministic per-student demo metrics when no graded exams exist yet."""
from typing import Dict, List, Any


def _seed_from_id(student_id: str, roll_no: int = 1) -> int:
    return (sum(ord(c) for c in student_id) + roll_no * 17) % 100


def demo_academic_profile(student) -> Dict[str, Any]:
    seed = _seed_from_id(student.id, student.roll_no or 1)
    roll = student.roll_no or 1
    base = 48 + (roll * 5) + (seed % 22)
    base = min(96, max(38, base))

    math = min(100, max(35, base + (seed % 11) - 5))
    science = min(100, max(35, base + ((seed + 13) % 9) - 4))
    english = min(100, max(35, base + ((seed + 7) % 13) - 8))
    hindi = min(100, max(35, base + ((seed + 3) % 7) - 2))
    social = min(100, max(35, base + ((seed + 21) % 10) - 6))
    attendance = min(99, max(78, 82 + (seed % 15)))

    weak_pool = [
        ("Trigonometry", "Mathematics"),
        ("Acids, Bases & Salts", "Science"),
        ("Grammar: Tenses", "English"),
        ("Map Work", "Social Studies"),
        ("Organic Chemistry", "Science"),
        ("Coordinate Geometry", "Mathematics"),
    ]
    weak_count = 1 + (seed % 3)
    weak_points = []
    for i in range(weak_count):
        topic, subject = weak_pool[(seed + i * 3) % len(weak_pool)]
        score = max(32, min(58, 45 + ((seed + i * 7) % 14) - 7))
        weak_points.append({
            "topic": topic,
            "subject": subject,
            "score": round(score, 1),
            "tip": f"Revise {topic.lower()} with 2 practice sets this week.",
        })

    months = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr"]
    overall = round((math + science + english + hindi + social) / 5, 1)
    monthly_trend = []
    for i, month in enumerate(months):
        drift = i - 2
        monthly_trend.append({
            "month": month,
            "academic": max(35, min(100, overall + drift * 2 + (seed % 5) - 2)),
            "sports": max(35, min(100, 60 + roll * 2 + (seed % 12) + drift)),
        })

    return {
        "student_name": student.name,
        "class_grade": student.class_grade or "10",
        "section": student.section or "A",
        "roll_no": roll,
        "attendance": attendance,
        "academic_averages": {
            "Math": round(math, 1),
            "Science": round(science, 1),
            "English": round(english, 1),
            "Hindi": round(hindi, 1),
            "Social St.": round(social, 1),
        },
        "weak_points": weak_points,
        "monthly_trend": monthly_trend,
        "math_topics": [
            {"topic": "Algebra", "score": round(math + 4, 1)},
            {"topic": "Geometry", "score": round(math - 6, 1)},
            {"topic": "Trigonometry", "score": round(math - 14, 1)},
            {"topic": "Statistics", "score": round(math + 8, 1)},
        ],
        "is_demo_data": True,
    }


def demo_sports_profile(student) -> Dict[str, Any]:
    seed = _seed_from_id(student.id, student.roll_no or 1)
    roll = student.roll_no or 1
    running = min(98, max(45, 55 + roll * 3 + (seed % 18)))
    cricket = min(98, max(40, 50 + ((seed + 5) % 20) + roll))
    yoga = min(98, max(42, 48 + ((seed + 11) % 22)))
    kabaddi = min(98, max(44, 52 + ((seed + 19) % 16) + roll // 2))

    return {
        "student_name": student.name,
        "sports_metrics": {
            "Running": round(running, 1),
            "Cricket": round(cricket, 1),
            "Yoga": round(yoga, 1),
            "Kabaddi": round(kabaddi, 1),
        },
        "percentile_ranks": {
            "running": round(55 + (seed % 35), 1),
            "cricket": round(50 + ((seed + 7) % 38), 1),
            "yoga": round(45 + ((seed + 13) % 40), 1),
            "kabaddi": round(48 + ((seed + 21) % 36), 1),
        },
        "latest_run": {
            "dist_km": round(0.8 + (seed % 15) / 10, 1),
            "duration_min": round(6 + (seed % 12), 1),
            "avg_hr": 128 + (seed % 25),
            "vo2_max": round(38 + (seed % 18) + roll * 0.3, 1),
        },
        "latest_run_telemetry": [],
        "latest_pose_form_score": round(72 + (seed % 24), 1),
        "latest_pose_feedback": {
            "form_feedback": "Keep knees aligned and maintain steady breathing during squats."
        },
        "is_demo_data": True,
    }
