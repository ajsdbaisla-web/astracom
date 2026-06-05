from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime

# --- Auth Schemas ---
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str  # 'Admin', 'Teacher', 'Coach', 'Student'
    school_id: Optional[str] = None
    
    # Student specific (optional)
    class_grade: Optional[str] = None
    section: Optional[str] = None
    roll_no: Optional[int] = None
    gender: Optional[str] = None  # 'Male', 'Female'
    birth_date: Optional[datetime] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    name: str
    email: str
    student_id: Optional[str] = None

# --- Academic Schemas ---
class ExamTemplateCreate(BaseModel):
    subject_id: str
    exam_name: str
    class_grade: str
    max_score: int
    rubric_json: List[Dict[str, Any]]

class ManualSportMetricSubmit(BaseModel):
    student_id: str
    sport_name: str
    metric_type: str
    score: float

class StudentCreate(BaseModel):
    name: str
    school_id: str
    class_grade: Optional[str] = "10"
    section: Optional[str] = "A"
    roll_no: Optional[int] = None
    gender: Optional[str] = "Male"

# --- Remedial Insight Schemas ---
class RemedialInsightResponse(BaseModel):
    id: str
    student_id: str
    student_name: str
    assessment_id: str
    ai_draft_text: str
    final_published_text: Optional[str] = None
    status: str
    created_at: datetime
    reviewed_at: Optional[datetime] = None

class RemedialInsightApprove(BaseModel):
    final_published_text: Optional[str] = None
