from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session,joinedload
from sqlalchemy.exc import IntegrityError
from typing import Dict,List
from app.basemodels import CourseBase,CourseUpdate
from app.Base import Course, PublishStatusEnum,Module,Project
from app.deps import get_db,UserRole,role_checker
from enum import Enum


def create_course(course_data: CourseBase, db: Session = Depends(get_db)) -> Dict:
 
    # Check if course with same title exists
    existing_course = db.query(Course).filter(Course.title == course_data.title).first()
    if existing_course:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Course with title '{course_data.title}' already exists"
        )
    
    try:
        db_course = Course(
            title=course_data.title,
            description=course_data.description,
            language=course_data.language
        )
        db.add(db_course)
        db.commit()
        db.refresh(db_course)
        return {"message": "Course created successfully", "course_id": db_course.id}
        
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Course creation failed due to database constraint violation"
        )
    

# ---------------- UPDATE ----------------

def update_course(db:Session,course_id: int, course_data: CourseBase) -> Dict:

    # Check if the course exists
    db_course = db.query(Course).filter(Course.id == course_id).first()
    if not db_course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Course with ID {course_id} not found"
        )

    # Check for duplicate title (if different from current course)
    duplicate_course = (
        db.query(Course)
        .filter(Course.title == course_data.title, Course.id != course_id)
        .first()
    )
    if duplicate_course:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Another course with title '{course_data.title}' already exists"
        )

    try:
        # Update course fields
        db_course.title = course_data.title
        db_course.description = course_data.description
        db_course.language = course_data.language

        db.commit()
        db.refresh(db_course)

        return {
            "message": "Course updated successfully",
            "course": {
                "id": db_course.id,
                "title": db_course.title,
                "description": db_course.description,
                "language": db_course.language
            }
        }

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Course update failed due to database constraint violation"
        )
def delete_course(course_id: int, db: Session = Depends(get_db)) -> Dict:
  
    db_course = db.query(Course).filter(Course.id == course_id).first()
    if not db_course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Course with ID {course_id} not found"
        )
    
    db.delete(db_course)
    db.commit()
    
    return {"message": f"Course with ID {course_id} deleted successfully"}

def get_course_by_id(course_id: int, db: Session = Depends(get_db)) -> Dict:
    """
    Fetch a published course by ID with modules, lessons, materials, and projects (with files).
    """
    course = db.query(Course).filter(Course.id == course_id).first()

    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Course with ID {course_id} not found"
        )

    # Allow only published courses
    if course.publish_status != PublishStatusEnum.published:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Course '{course.title}' is not published yet"
        )

    # -----------------------
    # Modules + Lessons + Materials
    # -----------------------
    modules_data = []
    for module in list(course.modules or []):
        lessons_data = []
        for lesson in list(module.lessons or []):
            lesson_materials = [
                {
                    "id": m.id,
                    "file_name": m.file_name,
                    "file_url": m.file_url,
                    "status": m.status,
                    "uploaded_at": m.uploaded_at
                }
                for m in list(lesson.materials or [])
                if getattr(m, "status", None) == "approved"
            ]

            lessons_data.append({
                "id": lesson.id,
                "title": lesson.title,
                "description": getattr(lesson, "description", None),
                "content_type": getattr(lesson, "content_type", None),
                "content_url": getattr(lesson, "content_url", None),
                "language": getattr(lesson, "language", None),
                "materials": lesson_materials
            })

        modules_data.append({
            "id": module.id,
            "title": module.title,
            "position": getattr(module, "position", None),
            "lessons": lessons_data
        })

    # -----------------------
    # Projects + Files
    # -----------------------
    projects_data = []
    for p in list(getattr(course, "projects", []) or []):
        # Include project files
        project_files = [
            {
                "id": f.id,
                "file_name": f.file_name,
                "file_url": f.file_url,
                "status": f.status,
                "uploaded_at": f.uploaded_at
            }
            for f in list(getattr(p, "files", []) or [])
        ]

        # Append only approved or published projects
        if getattr(p, "status", "approved") == "approved":
            projects_data.append({
                "id": p.id,
                "course_id": getattr(p, "course_id", None),
                "title": getattr(p, "title", None),
                "description": getattr(p, "description", None),
                "requirements": getattr(p, "requirements", None),
                "due_date": getattr(p, "due_date", None),
                "files": project_files
            })

    # -----------------------
    # Final structured response
    # -----------------------
    return {
        "id": course.id,
        "title": course.title,
        "description": course.description,
        "language": course.language,
        "publish_status": course.publish_status,
        "created_at": course.created_at,
        "updated_at": course.updated_at,
        "modules": modules_data,
        "projects": projects_data
    }

def get_all_courses_with_content(db: Session):
    """
    Fetch all published courses with modules, lessons, and approved materials/files.
    """
    # ✅ Filter only published courses
    courses = db.query(Course).filter(Course.publish_status == "published").all()

    if not courses:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No published courses found"
        )

    result = []
    for course in courses:
        modules_data = []
        for module in course.modules or []:

            lessons_data = []
            for lesson in module.lessons or []:
                # Include only approved lesson-level materials
                lesson_materials = [
                    {
                        "id": m.id,
                        "file_name": m.file_name,
                        "file_url": m.file_url,
                        "status": m.status,
                        "uploaded_at": m.uploaded_at
                    }
                    for m in lesson.materials or []
                    if m.status == "approved"
                ]

                lessons_data.append({
                    "id": lesson.id,
                    "title": lesson.title,
                    "description": lesson.description,
                    "content_type": lesson.content_type,
                    "content_url": lesson.content_url,
                    "language": lesson.language,
                    "materials": lesson_materials
                })

            modules_data.append({
                "id": module.id,
                "title": module.title,
                "position": module.position,
                "lessons": lessons_data
            })
            
        result.append({
            "id": course.id,
            "title": course.title,
            "description": course.description,
            "language": course.language,
            "publish_status": course.publish_status,
            "modules": modules_data
        })

    return {"total": len(result), "courses": result}




def get_all_unpublished_courses(db: Session = Depends(get_db)) -> Dict:
  
    courses = (
        db.query(Course)
        .filter(Course.publish_status != PublishStatusEnum.published.value)
        .all()
    )

    if not courses:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No unpublished courses found"
        )

    course_list = [
        {
            "id": course.id,
            "title": course.title,
            "description": course.description,
            "language": course.language,
            "publish_status": course.publish_status,
            "created_at": course.created_at,
            "updated_at": course.updated_at,
        }
        for course in courses
    ]

    return {"total": len(course_list), "courses": course_list}


def update_course_status(db: Session, course_id: int, new_status: PublishStatusEnum, user = Depends(role_checker([UserRole.admin]))) -> dict:
    """
    Update the publish status of a course (Admin only).
    
    Args:
        db (Session): Database session
        course_id (int): ID of the course to update
        new_status (PublishStatusEnum): New publish status
        current_user: Logged-in user (from JWT)
        
    Returns:
        dict: Updated course info
    """


    # 2️⃣ Find course
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Course with ID {course_id} not found"
        )

    # 3️⃣ Update status
    course.publish_status = new_status.value
    db.commit()
    db.refresh(course)

    return {
        "message": f"Course '{course.title}' status updated to '{course.publish_status}'",
        "course_id": course.id,
        "new_status": course.publish_status
    }