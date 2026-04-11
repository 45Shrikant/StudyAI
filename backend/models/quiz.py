from sqlalchemy import Column, Integer, String, DateTime, Float
from sqlalchemy.sql import func
from db.database import Base

class db_quiz_history(Base):
    __tablename__ = "quiz_history"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, nullable=False)
    class_name = Column(String, nullable=False)
    file_name = Column(String, nullable=False)
    difficulty = Column(String, nullable=False)
    time_limit = Column(Integer, nullable=False)
    num_questions = Column(Integer, nullable=False)
    score = Column(Float, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
