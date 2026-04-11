from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from db.database import get_db
from schemas.quiz import QuizGenerateRequest, QuizResultRequest, QuizHistoryListResponse, QuizHistoryResponse
from models.quiz import db_quiz_history
import uuid
import logging

from core.vector_store import get_vector_store
from core.quiz_generator import quiz_chain

router = APIRouter(prefix="/quiz", tags=["quiz"])

@router.post("/generate")
def generate_quiz(request: QuizGenerateRequest, db: Session = Depends(get_db)):
    try:
        # 1. Fetch vector store for class_id
        vector_store = get_vector_store(request.class_id)
        
        # 2. Extract docs matching the file_name
        context = ""
        docstore_dict = vector_store.docstore._dict
        for doc_id, doc in docstore_dict.items():
            if doc.metadata.get("source") in request.file_names:
                context += doc.page_content + "\n\n"
        
        if not context.strip():
            raise HTTPException(status_code=400, detail="No extractable text found for this file.")
        
        # 3. Limit context to avoid context window explosion
        context = context[:10000]

        # 4. Invoke LLM Chain
        quiz_data = quiz_chain.invoke({
            "context": context,
            "num_questions": request.num_questions,
            "difficulty": request.difficulty
        })

        return {"success": True, "quiz_data": quiz_data}
        
    except Exception as e:
        import traceback
        logging.error(f"Quiz generation failed: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/save_result")
def save_quiz_result(request: QuizResultRequest, db: Session = Depends(get_db)):
    try:
        new_result = db_quiz_history(
            id=f"quiz_{uuid.uuid4().hex[:8]}",
            user_id=request.user_id,
            class_name=request.class_name,
            file_name=request.file_name,
            difficulty=request.difficulty,
            time_limit=request.time_limit,
            num_questions=request.num_questions,
            score=request.score
        )
        db.add(new_result)
        db.commit()
        return {"success": True, "message": "Result saved successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/history/{user_id}", response_model=QuizHistoryListResponse)
def get_quiz_history(user_id: str, db: Session = Depends(get_db)):
    try:
        histories = db.query(db_quiz_history).filter(db_quiz_history.user_id == user_id).order_by(db_quiz_history.created_at.desc()).all()
        return QuizHistoryListResponse(history=histories)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
