from sqlalchemy.orm import Session
from datetime import datetime
from app.Base import Project, ProjectFile

# ---------------- Create Project ----------------
def create_project(db: Session, course_id: int, title: str,
                   description: str = "", requirements: str = "",
                   due_date: datetime = None) -> Project:
    new_project = Project(
        course_id=course_id,
        title=title,
        description=description,
        requirements=requirements,
        due_date=due_date,
        created_at=datetime.now()
    )
    db.add(new_project)
    db.commit()
    db.refresh(new_project)
    return new_project

# ---------------- Add Project File ----------------
def add_project_file(db: Session, project_id: int, file_name: str, file_url: str) -> ProjectFile:
    project_file = ProjectFile(
        project_id=project_id,
        file_name=file_name,
        file_url=file_url,
        uploaded_at=datetime.now(),
        status="uploaded"
    )
    db.add(project_file)
    db.commit()
    db.refresh(project_file)
    return project_file


# -----------------------------
# Get all projects
# -----------------------------
def get_all_projects(db: Session):
    """Retrieve all projects."""
    return db.query(Project).all()


# -----------------------------
# Get project by ID
# -----------------------------
def get_project_by_id(db: Session, project_id: int):
    """Retrieve project with associated files."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if project:
        project.files = db.query(ProjectFile).filter(ProjectFile.project_id == project_id).all()
    return project


# -----------------------------
# Delete project
# -----------------------------
def delete_project(db: Session, project_id: int):
    """Delete project and its files."""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        return None

    db.query(ProjectFile).filter(ProjectFile.project_id == project_id).delete()
    db.delete(project)
    db.commit()
    return True
