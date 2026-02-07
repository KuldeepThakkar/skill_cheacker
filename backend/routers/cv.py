from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from services.cv_analyzer import analyze_cv
from routers.auth import get_current_user
import models

router = APIRouter(prefix="/cv", tags=["CV Processing"])

@router.post("/upload")
async def upload_cv(
    file: UploadFile = File(...), 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    content = await file.read()
    text = content.decode("utf-8", errors="ignore")
    
    analysis = analyze_cv(text)
    
    # Save to DB
    new_cv = models.CV(
        user_id=current_user.id,
        filename=file.filename,
        content_text=text,
        skills_detected=analysis["skills"]
    )
    db.add(new_cv)
    db.commit()
    db.refresh(new_cv)
    
    return {"message": "CV uploaded successfully", "analysis": analysis, "cv_id": new_cv.id}

@router.get("/analysis")
def get_cv_analysis(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    cv = db.query(models.CV).filter(models.CV.user_id == current_user.id).order_by(models.CV.uploaded_at.desc()).first()
    if not cv:
        raise HTTPException(status_code=404, detail="No CV found")
    return {"skills": cv.skills_detected, "uploaded_at": cv.uploaded_at}
