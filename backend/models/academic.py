import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Integer, Float, JSON
from sqlalchemy.orm import relationship
from database import Base

class ExamTemplate(Base):
    __tablename__ = "exam_templates"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    subject_id = Column(String(36), ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False)
    exam_name = Column(String(255), nullable=False)
    class_grade = Column(String(50), nullable=False)  # CBSE Class e.g., '10'
    max_score = Column(Integer, nullable=False, default=100)
    
    # JSON schema defining the exam questions, correct answers, max marks, and mapped topic_ids
    # Format: [ { "q_no": 1, "max_marks": 5, "rubric": "explain photosynthesis", "topic_id": "..." } ]
    rubric_json = Column(JSON, nullable=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    subject = relationship("Subject", back_populates="exams")
    student_exams = relationship("StudentExam", back_populates="exam_template", cascade="all, delete-orphan")

class StudentExam(Base):
    __tablename__ = "student_exams"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    exam_template_id = Column(String(36), ForeignKey("exam_templates.id", ondelete="CASCADE"), nullable=False)
    
    # Supabase Storage path/URL for the uploaded handwritten answer sheet images or PDF
    scanned_sheet_url = Column(String(1024), nullable=True)
    status = Column(String(50), default="pending_ocr")  # 'pending_ocr', 'ocr_completed', 'needs_review', 'graded'
    total_score = Column(Float, default=0.0)
    
    graded_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    student = relationship("User", back_populates="student_exams")
    exam_template = relationship("ExamTemplate", back_populates="student_exams")
    answers = relationship("ExamAnswer", back_populates="student_exam", cascade="all, delete-orphan")

class ExamAnswer(Base):
    __tablename__ = "exam_answers"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_exam_id = Column(String(36), ForeignKey("student_exams.id", ondelete="CASCADE"), nullable=False)
    question_number = Column(Integer, nullable=False)
    
    # OCR transcribed text from student's handwritten answer sheet
    digitized_text = Column(String(4000), nullable=True)
    score_awarded = Column(Float, default=0.0)
    ai_feedback = Column(String(2000), nullable=True)
    
    # CBSE Topic this question maps to for fine-grained weak-point tracing
    target_topic_id = Column(String(36), ForeignKey("topics.id", ondelete="SET NULL"), nullable=True)

    # Relationships
    student_exam = relationship("StudentExam", back_populates="answers")
    topic = relationship("Topic", back_populates="exam_answers")
