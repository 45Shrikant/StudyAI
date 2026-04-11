from db.database import Base
from sqlalchemy import Column, Integer, String, ForeignKey

class db_class(Base):
    __tablename__ = "classes"

    class_id = Column(String, primary_key=True, index=True)
    class_name = Column(String, nullable=False)
    class_code = Column(String, unique=True, nullable=False, index=True)

    faculty_id = Column(
        String,
        ForeignKey("faculty.faculty_id"),
        nullable=False
    )

    no_docs = Column(Integer, default=0)
