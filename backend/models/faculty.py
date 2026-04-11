from db.database import Base
from sqlalchemy import Column, String

class db_faculty(Base):
  __tablename__ = "faculty"

  faculty_id = Column(String, primary_key=True, index=True)
  name = Column(String, nullable=False)
  last_name = Column(String)
  email = Column(String, unique=True, nullable=False)
  password = Column(String, nullable=False)
