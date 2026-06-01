import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class School(Base):
    __tablename__ = "schools"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), nullable=False)
    city = Column(String(255), nullable=True)
    board = Column(String(50), default="CBSE")  # 'CBSE', 'ICSE', 'UP Board', 'Maharashtra', 'Karnataka', 'Delhi'
    plan = Column(String(50), default="Free")   # Free, Standard, Premium
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    users = relationship("User", back_populates="school", cascade="all, delete-orphan")

class Subject(Base):
    __tablename__ = "subjects"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(100), nullable=False)
    icon = Column(String(50), nullable=True)
    board = Column(String(50), default="All")  # 'All', 'CBSE', 'ICSE', 'UP Board', etc.

    # Relationships
    topics = relationship("Topic", back_populates="subject", cascade="all, delete-orphan")
    exams = relationship("ExamTemplate", back_populates="subject")

class Topic(Base):
    __tablename__ = "topics"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    subject_id = Column(String(36), ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), nullable=False)
    difficulty = Column(String(50), default="Medium")  # Easy, Medium, Hard
    board = Column(String(50), default="CBSE")         # 'CBSE', 'ICSE', 'UP Board', 'Maharashtra', 'Karnataka', 'Delhi'

    # Relationships
    subject = relationship("Subject", back_populates="topics")
    exam_answers = relationship("ExamAnswer", back_populates="topic")
