from fastapi import APIRouter,HTTPException,UploadFile,File,Form,Depends
from fastapi.responses import FileResponse as FastAPIFileResponse
import os
from sqlalchemy.orm import Session
from core.file_processing import process_txt,process_csv,process_pdf,process_handwritten_pdf
from db.database import get_db
from models.classes import db_class
from core.vector_store import get_vector_store
from models.faculty import db_faculty
from models.files import db_files
from sqlalchemy.exc import IntegrityError
import uuid
router=APIRouter(
  prefix="/files",
  tags=["files"]
)

@router.post("/upload-file")
async def upload_file(
  file:UploadFile=File(...),
  class_name:str=Form(...),
  class_id:str=Form(...),
  faculty_id:str=Form(...),
  db:Session=Depends(get_db)
):
  faculty = db.query(db_faculty).filter(db_faculty.faculty_id == faculty_id).first()
  if not faculty:
    raise HTTPException(status_code=404, detail="Faculty not found")
  
  extension=file.filename.split(".")[-1].lower()

  if extension not in {"txt","pdf","csv"}:
    raise HTTPException(
      status_code=400,
      detail="only txt,pdf and csv files are supported"
    )
  
  try:
    file_bytes=await file.read()
  except Exception:
    raise HTTPException(status_code=400,detail="Failed to load file")
  
  metadata={
    "class_id":class_id,
    "class_name":class_name,
    "faculty_id":faculty_id,
    "source":file.filename,
    "file_type":extension
  }

  try:
    if(extension=="txt"):
      documents=process_txt(file_bytes,metadata)
    elif(extension=="pdf"):
      documents=process_handwritten_pdf(file_bytes,metadata)
    elif(extension=="csv"):
      documents=process_csv(file_bytes,metadata)

    vector_store = get_vector_store(class_id)
    vector_store.add_documents(documents)

    vector_store.save_local(f"vector_stores/{class_id}")

    file_id=f"file_{uuid.uuid4().hex[:8]}" 
    
    upload_dir = "uploads"
    os.makedirs(upload_dir, exist_ok=True)
    file_path = os.path.join(upload_dir, f"{file_id}_{file.filename}")
    with open(file_path, "wb") as f:
        f.write(file_bytes)

    new_file=db_files(
      file_id=file_id,
      file_name=file.filename,
      class_id=class_id
    )
    db.add(new_file)

    cls_obj=db.query(db_class).filter(db_class.faculty_id==faculty_id,db_class.class_id==class_id).first()
    cls_obj.no_docs=cls_obj.no_docs+1

    db.commit()
    db.refresh(cls_obj)
    
  except IntegrityError:
    db.rollback()
    raise HTTPException(status_code=409,detail="Duplicate document detected")
  except ValueError as e:
    db.rollback()
    raise HTTPException(status_code=400,detail=str(e))
  except Exception as e:
    db.rollback()
    raise HTTPException(status_code=400,detail=str(e))
  
  return {
    "success":True,
        "filename": file.filename,
        "class_id": class_id,
        "file_type": extension,
        "total_chunks": len(documents),
        "message": "Document processed successfully"
  }

@router.get("/download/{file_id}")
def download_file(file_id: str, download: bool = False, db: Session = Depends(get_db)):
    db_file = db.query(db_files).filter(db_files.file_id == file_id).first()
    if not db_file:
        raise HTTPException(status_code=404, detail="File not found in database")
    
    file_path = os.path.join("uploads", f"{file_id}_{db_file.file_name}")
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Physical file not found on disk")
    
    content_disposition = "attachment" if download else "inline"
    return FastAPIFileResponse(
        path=file_path,
        filename=db_file.file_name,
        content_disposition_type=content_disposition
    )