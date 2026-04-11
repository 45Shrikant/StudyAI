from fastapi import APIRouter,Depends,HTTPException
from schemas.sign_up import SignupRequest,SignupResponse
from sqlalchemy.orm import Session
from db.database import get_db
from models.users import db_user
from models.faculty import db_faculty

router=APIRouter(
  prefix="/signup",
  tags=["sign up"]
)

@router.post("/",response_model=SignupResponse)
def sign_up_fun(
  request:SignupRequest,
  db:Session=Depends(get_db)
):
  if request.role == "faculty":
    user = db.query(db_faculty).filter(db_faculty.faculty_id==request.user_id).first()
    if not user:
      new_user = db_faculty(
        faculty_id=request.user_id,
        name=request.user_name,
        last_name=request.last_name,
        email=request.email,
        password=request.password
      )
      db.add(new_user)
      db.commit()
      db.refresh(new_user)
      return SignupResponse(
          user_id=new_user.faculty_id,
          user_name=new_user.name,
          last_name=new_user.last_name,
          email=new_user.email,
          password=new_user.password,
          role=request.role
      )
    else:
      db.rollback()
      raise HTTPException(status_code=400,detail="Faculty id already exist")
  else:
    user=db.query(db_user).filter(db_user.user_id==request.user_id).first()
    if not user:
      new_user=db_user(
        user_id=request.user_id,
        user_name=request.user_name,
        last_name=request.last_name,
        email=request.email,
        password=request.password   
      )
      db.add(new_user)
      db.commit()
      db.refresh(new_user)
      return SignupResponse(
          user_id=new_user.user_id,
          user_name=new_user.user_name,
          last_name=new_user.last_name,
          email=new_user.email,
          password=new_user.password,
          role=request.role
      )
    else:
      db.rollback()
      raise HTTPException(status_code=400,detail="user id already exist")