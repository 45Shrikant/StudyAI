from fastapi import APIRouter,Depends,HTTPException
from models.classes import db_class
from models.faculty import db_faculty
from models.users import db_user
from models.student_classes import db_student_classes
from schemas.classes import CreateClassRequest,CreateClassResponse,GetClassesResponse,FileResponse,ClassResponse,JoinClassRequest,InviteStudentRequest,GetAllStudentsResponse,StudentResponse
from db.database import get_db
from sqlalchemy.orm import Session
import uuid
import random
import string
import os
import smtplib
from email.mime.text import MIMEText
from datetime import datetime, timedelta
from core.embedding import embeddings
from core.vector_store import get_vector_store as create_vector_store
from models.files import db_files
from models.invites import db_invite
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

router=APIRouter(
  prefix="/class",
  tags=["class operations"]
)

def generate_class_code(length=6):
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=length))

@router.post("/create",response_model=CreateClassResponse)
def create_class(
  request:CreateClassRequest,
  db:Session=Depends(get_db)
):
  faculty = db.query(db_faculty).filter(db_faculty.faculty_id == request.faculty_id).first()
  if not faculty:
    raise HTTPException(status_code=404, detail="Faculty not found")
  
  existing_class = db.query(db_class).filter(
      db_class.class_name == request.class_name,
      db_class.faculty_id == request.faculty_id
  ).first()

  if existing_class:
    raise HTTPException(
      status_code=400,
      detail="Class name already exists for this faculty"
    )
  
  try:
    unique_id = uuid.uuid4().hex[:8]
    class_id = f"class_{unique_id}"
    class_code = generate_class_code()
    
    # Ensure code is unique
    while db.query(db_class).filter(db_class.class_code == class_code).first():
        class_code = generate_class_code()

    # create vector db for this class
    create_vector_store(class_id)

    new_class=db_class(
      class_id=class_id,
      class_name=request.class_name,
      faculty_id=request.faculty_id,
      class_code=class_code,
      no_docs=0
    )
    db.add(new_class)
    db.commit()
    db.refresh(new_class)

    return new_class
  
  except Exception as e:
    db.rollback()
    raise HTTPException(status_code=400,detail=str(e))

@router.post("/join")
def join_class(
  request:JoinClassRequest,
  db:Session=Depends(get_db)
):
  user = db.query(db_user).filter(db_user.user_id == request.user_id).first()
  if not user:
    raise HTTPException(status_code=404, detail="Student not found")

  class_obj = db.query(db_class).filter(db_class.class_code == request.class_code).first()
  if not class_obj:
    raise HTTPException(status_code=404, detail="Class not found with that code")
  
  existing_join = db.query(db_student_classes).filter(
      db_student_classes.user_id == request.user_id,
      db_student_classes.class_id == class_obj.class_id
  ).first()

  if existing_join:
    raise HTTPException(status_code=400, detail="Already joined this class")

  new_join = db_student_classes(
      user_id=request.user_id,
      class_id=class_obj.class_id
  )
  db.add(new_join)
  db.commit()
  return {"message": "Successfully joined class", "class_name": class_obj.class_name}

@router.get("/faculty-classes",response_model=GetClassesResponse)
def get_faculty_classes(
  faculty_id:str,
  db:Session=Depends(get_db)
):
  faculty=db.query(db_faculty).filter(db_faculty.faculty_id==faculty_id).first()
  if not faculty:
    raise HTTPException(status_code=400,detail="invalid faculty id")

  try:
    class_responses=[]
    classes=db.query(db_class).filter(db_class.faculty_id==faculty_id).all()

    for cls in classes:
      curr_files = (
          db.query(db_files.file_id, db_files.file_name, db_files.created_at)
          .filter(db_files.class_id == cls.class_id)
          .all()
      )
      
      file_responses = [
          FileResponse(file_id=file_id, file_name=file_name, created_at=created_at)
          for file_id, file_name, created_at in curr_files
      ]
      class_responses.append(
        ClassResponse(
          class_id=cls.class_id,
          class_name=cls.class_name,
          class_code=cls.class_code,
          no_docs=cls.no_docs or 0,
          files=file_responses
        )
      )

    return GetClassesResponse(classes=class_responses)
  except Exception as e:
    raise HTTPException(status_code=400,detail=f"Faculty classes error: {str(e)}")

@router.get("/student-classes",response_model=GetClassesResponse)
def get_student_classes(
  user_id:str,
  db:Session=Depends(get_db)
):
  user=db.query(db_user).filter(db_user.user_id==user_id).first()
  if not user:
    raise HTTPException(status_code=400,detail="invalid student id")

  try:
    class_responses=[]
    joined_classes = db.query(db_student_classes).filter(db_student_classes.user_id==user_id).all()
    
    for jc in joined_classes:
        cls = db.query(db_class).filter(db_class.class_id == jc.class_id).first()
        if cls:
          curr_files = (
              db.query(db_files.file_id, db_files.file_name, db_files.created_at)
              .filter(db_files.class_id == cls.class_id)
              .all()
          )
          file_responses = [
              FileResponse(file_id=file_id, file_name=file_name, created_at=created_at)
              for file_id, file_name, created_at in curr_files
          ]
          class_responses.append(
            ClassResponse(
              class_id=cls.class_id,
              class_name=cls.class_name,
              class_code=cls.class_code,
              no_docs=cls.no_docs or 0,
              files=file_responses
            )
          )

    return GetClassesResponse(classes=class_responses)
  except Exception as e:
    raise HTTPException(status_code=400,detail=f"Student classes error: {str(e)}")



def send_email(to_email, link):

    sender = "bhalsingharshad@gmail.com"
    password = "zilrgawzvfhusysm"

    msg = MIMEMultipart("alternative")
    msg["Subject"] = "You're Invited to Join a Class 🎓"
    msg["From"] = f"Study Buddy AI <{sender}>"
    msg["To"] = to_email

    html_content = f"""
    <html>
    <body style="font-family: Arial, sans-serif; background-color: #f4f6f8; margin: 0; padding: 0;">
        <div style="max-width: 600px; margin: 30px auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">

            <div style="background: #4f46e5; padding: 20px; text-align: center; color: white;">
                <h2 style="margin: 0;">Study Buddy AI</h2>
            </div>

            <div style="padding: 30px;">
                <h3 style="color: #333;">You're Invited! 🎉</h3>
                
                <p style="color: #555; line-height: 1.6;">
                    You have been invited to join a class on <strong>Study Buddy AI</strong>.
                    Click the button below to access your classroom and start learning.
                </p>

                <div style="text-align: center; margin: 30px 0;">
                    <a href="{link}" style="
                        background-color: #4f46e5;
                        color: white;
                        padding: 12px 25px;
                        text-decoration: none;
                        border-radius: 6px;
                        font-weight: bold;
                        display: inline-block;
                    ">
                        Join Class
                    </a>
                </div>

                <p style="color: #777; font-size: 14px;">
                    If the button doesn't work, copy and paste this link into your browser:
                </p>

                <p style="word-break: break-all; font-size: 13px; color: #4f46e5;">
                    {link}
                </p>

                <hr style="border: none; border-top: 1px solid #eee; margin: 25px 0;" />

                <p style="font-size: 12px; color: #999;">
                    This invitation was sent via Study Buddy AI. If you were not expecting this, you can safely ignore this email.
                </p>
            </div>
        </div>
    </body>
    </html>
    """

    msg.attach(MIMEText(html_content, "html"))

    try:
        with smtplib.SMTP("smtp.gmail.com", 587) as server:
            server.starttls()
            server.login(sender, password)
            server.send_message(msg)
    except Exception as e:
        print(f"Failed to send email: {e}")

@router.get("/all-students", response_model=GetAllStudentsResponse)
def get_all_students(db: Session = Depends(get_db)):
    students = db.query(db_user).all()
    student_responses = [
        StudentResponse(
            user_id=s.user_id,
            user_name=s.user_name,
            last_name=s.last_name or "",
            email=s.email
        ) for s in students
    ]
    return GetAllStudentsResponse(students=student_responses)

@router.post("/invite")
def send_invite(
    request: InviteStudentRequest,
    db: Session = Depends(get_db)
):
    users = db.query(db_user).filter(db_user.email.in_(request.emails)).all()
    found_emails = {user.email for user in users}
    invalid_emails = [email for email in request.emails if email not in found_emails]

    if invalid_emails:
        raise HTTPException(status_code=400, detail=f"These emails are not registered for Study Buddy AI: {', '.join(invalid_emails)}")

    for email in request.emails:
        token = uuid.uuid4().hex

        invite = db_invite(
            invite_id=uuid.uuid4().hex,
            email=email,
            class_id=request.class_id,
            token=token,
            expires_at=datetime.utcnow() + timedelta(days=1)
        )

        db.add(invite)
        invite_link = f"{os.getenv('FRONTEND_URL', 'http://localhost:5173')}/join-class/{token}"
        send_email(email, invite_link)

    db.commit()

    return {"message": f"Invites sent successfully to {len(request.emails)} students"}

@router.get("/join-by-token/{token}")
def join_by_token(token: str, user_id: str, db: Session = Depends(get_db)):
    invite = db.query(db_invite).filter(db_invite.token == token).first()

    if not invite or invite.is_used:
        raise HTTPException(status_code=400, detail="Invalid or expired invite")

    if invite.expires_at and invite.expires_at < datetime.utcnow():
        raise HTTPException(status_code=400, detail="Invite has expired")

    existing_join = db.query(db_student_classes).filter(
        db_student_classes.user_id == user_id,
        db_student_classes.class_id == invite.class_id
    ).first()

    if existing_join:
        raise HTTPException(status_code=400, detail="Already joined this class")

    new_join = db_student_classes(
        user_id=user_id,
        class_id=invite.class_id
    )

    db.add(new_join)
    invite.is_used = True
    db.commit()

    class_obj = db.query(db_class).filter(db_class.class_id == invite.class_id).first()

    return {
        "message": "Joined class successfully",
        "class_id": invite.class_id,
        "class_name": class_obj.class_name if class_obj else ""
    }

@router.get("/{class_id}/members")
def get_class_members(class_id: str, db: Session = Depends(get_db)):
    class_obj = db.query(db_class).filter(db_class.class_id == class_id).first()
    if not class_obj:
        raise HTTPException(status_code=404, detail="Class not found")
        
    members = db.query(db_user).join(
        db_student_classes, db_user.user_id == db_student_classes.user_id
    ).filter(db_student_classes.class_id == class_id).all()
    
    return {
        "members": [
            {
                "user_id": m.user_id,
                "user_name": m.user_name,
                "last_name": m.last_name,
                "email": m.email
            } for m in members
        ]
    }
