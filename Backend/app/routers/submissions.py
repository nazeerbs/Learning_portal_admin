from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.deps import get_db
import app.crud.assignments_crud

router = APIRouter(prefix="/submissions", tags=["Submissions"])

@router.post("/")
def submit_assignment(assignment_id: int, student_id: int, file_url: str, db: Session = Depends(get_db)):
    return app.crud.assignments_crud.submit_assignment(db, assignment_id, student_id, file_url)

@router.put("/{submission_id}/grade")
def grade_submission(submission_id: int, grade: str, plagiarism_score: int, db: Session = Depends(get_db)):
    return app.crud.assignments_crud.grade_submission(db, submission_id, grade, plagiarism_score)
