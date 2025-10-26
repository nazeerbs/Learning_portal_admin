from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.deps import get_db
import app.crud.assignments_crud

router = APIRouter(prefix="/assignments", tags=["Assignments"])

@router.post("/")
def create_assignment(title: str, description: str, due_date: str, course: str, db: Session = Depends(get_db)):
    return app.crud.assignments_crud.create_assignment(db, title, description, due_date, course)

@router.get("/")
def list_assignments(db: Session = Depends(get_db)):
    return app.crud.assignments_crud.get_assignments(db)
