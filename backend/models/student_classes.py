from db.database import Base
from sqlalchemy import Column, String, ForeignKey

class db_student_classes(Base):
    __tablename__ = "student_classes"

    user_id = Column(
        String,
        ForeignKey("users.user_id"),
        primary_key=True
    )
    class_id = Column(
        String,
        ForeignKey("classes.class_id"),
        primary_key=True
    )
