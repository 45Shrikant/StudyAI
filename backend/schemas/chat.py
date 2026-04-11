from pydantic import BaseModel
from typing import List
class ChatRequest(BaseModel):
  user_id:str
  query:str
  class_ids:List[str]
  class_names:List[str]

class ChatResponse(BaseModel):
  response:str
  response_class_ids:List[str]
  response_class_names:List[str]
