from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.deps import get_db
import app.crud.assignments_crud

router = APIRouter(prefix="/certificates", tags=["Certificates"])

@router.post("/")
def issue_certificate(student_id: int, assignment_id: int, certificate_url: str, db: Session = Depends(get_db)):
    return app.crud.assignments_crud.issue_certificate(db, student_id, assignment_id, certificate_url)
