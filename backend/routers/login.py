from fastapi import APIRouter, Depends, HTTPException, status
from schemas.login import LoginRequest, LoginResponse
from db.database import get_db
from models.users import db_user
from models.faculty import db_faculty
from sqlalchemy.orm import Session

router = APIRouter(
    prefix="/login",
    tags=["login"]
)

@router.post("/", response_model=LoginResponse)
def user_login(
    request: LoginRequest,
    db: Session = Depends(get_db)
):
    if request.role == "faculty":
        user = db.query(db_faculty).filter(db_faculty.faculty_id == request.user_id).first()
    else:
        user = db.query(db_user).filter(db_user.user_id == request.user_id).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    if user.password != request.password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )

    return LoginResponse(
        user_id=request.user_id,
        user_name=user.name if request.role == "faculty" else user.user_name,
        last_name=user.last_name,
        password=user.password,
        role=request.role
    )
