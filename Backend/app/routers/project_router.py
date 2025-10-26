import os
from fastapi import APIRouter, UploadFile, File, Body, Depends, HTTPException,Form,BackgroundTasks
from sqlalchemy.orm import Session
from app.deps import get_db
from app.crud.project_crud import create_project,add_project_file,add_project_file,get_all_projects,delete_project
from app.basemodels import ProjectResponse, ProjectCreate, ProjectFileResponse
from app.Base import Course,Project
from typing import List,Optional
import json
import aiofiles
from datetime import datetime,date

router = APIRouter(prefix="/projects", tags=["Projects"])
UPLOAD_DIR = "uploads/projects"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# ---------------- CREATE PROJECT WITH FILES ----------------
@router.post("/", response_model=dict)
async def create_project_route(
    background_tasks: BackgroundTasks,
    course_id: int = Form(...),
    title: str = Form(...),
    description: Optional[str] = Form(""),
    requirements: Optional[str] = Form(""),
    due_date: Optional[str] = Form(None),  # accept string
    files: List[UploadFile] = File(None),
    db: Session = Depends(get_db)
):
    # ---------------- Convert due_date string to date ----------------
    due_date_obj: Optional[date] = None
    if due_date:
        formats = ["%Y-%m-%d", "%d-%m-%Y"]
        for fmt in formats:
            try:
                due_date_obj = datetime.strptime(due_date, fmt).date()
                break
            except ValueError:
                continue
        else:
            raise HTTPException(
                status_code=400,
                detail="Invalid date format for due_date. Accepted formats: YYYY-MM-DD, DD-MM-YYYY"
            )

    # ---------------- Create project ----------------
    project = create_project(
        db=db,
        course_id=course_id,
        title=title,
        description=description,
        requirements=requirements,
        due_date=due_date_obj
    )

    # ---------------- Save uploaded files ----------------
    uploaded_files = []
    if files:
        os.makedirs(UPLOAD_DIR, exist_ok=True)
        for file in files:
            filename = f"{datetime.now().strftime('%Y%m%d_%H%M%S')}_{file.filename}"
            file_path = os.path.join(UPLOAD_DIR, filename)

            async with aiofiles.open(file_path, "wb") as f:
                content = await file.read()
                await f.write(content)

            project_file = add_project_file(
                db=db,
                project_id=project.id,
                file_name=file.filename,
                file_url=f"/{file_path}"
            )
            uploaded_files.append(project_file)

    project_files_response = [
        ProjectFileResponse(file_name=f.file_name, file_url=f.file_url) for f in uploaded_files
    ]

    return {
        "message": "Project created successfully",
        "project": {
            "id": project.id,
            "title": project.title,
            "description": project.description,
            "requirements": project.requirements,
            "due_date": project.due_date,  # date only
            "files": project_files_response
        }
    }
# ---------------- GET PROJECTS ----------------
@router.get("/", response_model=List[ProjectResponse])
def get_projects(course_id: int = None, db: Session = Depends(get_db)):
    
    return get_all_projects(db)

# ---------------- DELETE PROJECT ----------------
@router.delete("/{project_id}", response_model=dict)
def remove_project(project_id: int, db: Session = Depends(get_db)):
    
    project = delete_project(db, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"message": "Project and files deleted successfully"}

@router.get("/projects/{project_id}", summary="Get project by ID", response_model=dict)
def get_project(project_id: int, db: Session = Depends(get_db)):
    """
    Retrieve a project along with its files and course info.
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Include files
    files = [
        {"id": f.id, "file_name": f.file_name, "file_url": f.file_url, "status": f.status}
        for f in project.files
    ]

    # Include course info
    course_info = {
        "id": project.course.id,
        "title": project.course.title
        # add other course fields if needed
    } if project.course else None

    return {
        "id": project.id,
        "title": project.title,
        "description": project.description,
        "requirements": project.requirements,
        "due_date": project.due_date,
        "created_at": project.created_at,
        "course": course_info,
        "files": files
    }
