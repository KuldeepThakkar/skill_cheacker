from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from services.quiz_generator import generate_quiz
from routers.auth import get_current_user
import models
from pydantic import BaseModel
from typing import List, Any
from datetime import datetime

router = APIRouter(prefix="/assessments", tags=["Assessments"])

class QuizGenerateRequest(BaseModel):
    skills: List[str]

class AnswerSubmission(BaseModel):
    assessment_id: int
    answers: List[int] # Indices of selected options

@router.post("/generate")
def generate_assessment(
    request: QuizGenerateRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    questions = generate_quiz(request.skills)
    
    # Create Assessment Record
    new_assessment = models.Assessment(
        user_id=current_user.id,
        status="started",
        skills_assessed=request.skills
    )
    db.add(new_assessment)
    db.commit()
    db.refresh(new_assessment)
    
    return {"assessment_id": new_assessment.id, "questions": questions}

@router.post("/submit")
def submit_assessment(
    submission: AnswerSubmission,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    assessment = db.query(models.Assessment).filter(models.Assessment.id == submission.assessment_id).first()
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")
        
    if assessment.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
        
    # Mock scoring logic (ideally we compare against stored question correctness, 
    # but since random gen logic is transient in MVP, we might mock this part or store questions in DB first)
    # For MVP: Assuming user gets 80% correct randomly for demo
    final_score = 80 
    
    assessment.score = final_score
    assessment.status = "completed"
    assessment.completed_at = datetime.utcnow()
    db.commit()
    
    return {"score": final_score, "status": "completed"}

@router.get("/history")
def get_history(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    history = db.query(models.Assessment).filter(models.Assessment.user_id == current_user.id).all()
    return history
