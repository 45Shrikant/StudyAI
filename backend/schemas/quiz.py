from pydantic import BaseModel
from typing import List
from datetime import datetime

class QuizGenerateRequest(BaseModel):
    class_id: str
    file_names: List[str]
    difficulty: str
    num_questions: int

class QuizResultRequest(BaseModel):
    user_id: str
    class_name: str
    file_name: str
    difficulty: str
    time_limit: int
    num_questions: int
    score: float

class QuizHistoryResponse(BaseModel):
    id: str
    class_name: str
    file_name: str
    difficulty: str
    time_limit: int
    num_questions: int
    score: float
    created_at: datetime
    
    class Config:
        from_attributes = True

class QuizHistoryListResponse(BaseModel):
    history: List[QuizHistoryResponse]
