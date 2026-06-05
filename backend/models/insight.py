import uuid
import enum
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, DateTime, ForeignKey, Enum, Index
from sqlalchemy.orm import relationship
from database import Base


class InsightStatus(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"


class RemedialInsight(Base):
    __tablename__ = "remedial_insights"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    assessment_id = Column(String(36), ForeignKey("student_exams.id", ondelete="CASCADE"), nullable=False)

    ai_draft_text = Column(Text, nullable=False)
    final_published_text = Column(Text, nullable=True)

    status = Column(
        Enum(InsightStatus, name="insight_status", values_callable=lambda x: [e.value for e in x]),
        default=InsightStatus.pending,
        nullable=False,
    )

    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    reviewed_at = Column(DateTime(timezone=True), nullable=True)

    student = relationship("User", back_populates="remedial_insights")
    assessment = relationship("StudentExam", back_populates="remedial_insights")

    __table_args__ = (
        Index(
            "idx_pending_insights",
            "status",
            postgresql_where=(status == InsightStatus.pending),
        ),
    )
