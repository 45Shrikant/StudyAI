from pydantic import BaseModel,Field
from typing import List
from datetime import datetime

class CreateClassRequest(BaseModel):
  class_name:str
  faculty_id:str

class JoinClassRequest(BaseModel):
  class_code:str
  user_id:str

class InviteStudentRequest(BaseModel):
  emails: List[str]
  class_id: str

class CreateClassResponse(BaseModel):
  class_id:str
  class_name:str
  class_code:str
  faculty_id:str
  no_docs:int

class FileResponse(BaseModel):
  file_id: str
  file_name: str
  created_at: datetime

        
class ClassResponse(BaseModel):
  class_id: str
  class_name: str
  class_code: str
  no_docs: int
  files: List[FileResponse] = Field(default_factory=list)

  class Config:
      from_attributes = True

class GetClassesResponse(BaseModel):
  classes: List[ClassResponse]

class StudentResponse(BaseModel):
  user_id: str
  user_name: str
  last_name: str
  email: str

class GetAllStudentsResponse(BaseModel):
  students: List[StudentResponse]
