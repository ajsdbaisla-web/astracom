import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Integer
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    school_id = Column(String(36), ForeignKey("schools.id", ondelete="SET NULL"), nullable=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=False, unique=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False)  # 'Admin', 'Teacher', 'Coach', 'Student'
    
    # Student specific fields
    class_grade = Column(String(50), nullable=True)  # e.g., '10'
    section = Column(String(50), nullable=True)      # e.g., 'A'
    roll_no = Column(Integer, nullable=True)
    gender = Column(String(20), nullable=True)       # 'Male', 'Female' (For fitness benchmarks)
    birth_date = Column(DateTime, nullable=True)    # For athletic age group calculations
    
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    school = relationship("School", back_populates="users")
    student_exams = relationship("StudentExam", back_populates="student", cascade="all, delete-orphan")
    wearable_activities = relationship("WearableActivity", back_populates="student", cascade="all, delete-orphan")
    pose_videos = relationship("PoseVideoAssessment", back_populates="student", cascade="all, delete-orphan")
    sports_metrics = relationship("SportMetric", back_populates="student", cascade="all, delete-orphan")
    remedial_insights = relationship("RemedialInsight", back_populates="student", cascade="all, delete-orphan")
