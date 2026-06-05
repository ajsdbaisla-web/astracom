from database import Base
from models.school import School, Subject, Topic
from models.user import User
from models.academic import ExamTemplate, StudentExam, ExamAnswer
from models.insight import RemedialInsight, InsightStatus
from models.sports import WearableActivity, PoseVideoAssessment, SportMetric

# Grouping all metadata for Alembic migrations
metadata = Base.metadata
