from fastapi import APIRouter, Depends,Query
from sqlalchemy.orm import Session
from app.crud.courses_crud import create_course,get_course_by_id,get_all_courses_with_content,get_all_unpublished_courses,delete_course,update_course,update_course_status
from app.basemodels import CourseBase,CourseStatusFilter,CourseUpdate
from app.deps import get_db,UserRole,role_checker
from app.Base import PublishStatusEnum,User
# from app.utils.role_check import admin_required

from typing import Dict,List


router = APIRouter(prefix="/courses", tags=["Courses"])

# ---------------create endpoint---------------------------#
@router.post("/create")
def create_course_endpoint(course: CourseBase, db: Session = Depends(get_db)):
    return create_course(course, db)

# --------------------update endpoint-------------------- #
# Update an existing course
@router.put("/update/{course_id}", response_model=Dict)
def update_course_route(course_id: int, course_data: CourseUpdate, db: Session = Depends(get_db)):
    
    return update_course(db, course_id, course_data) 



# --------------------delete endpoint-------------------- #
@router.delete("/delete/{course_id}")
def delete_course_endpoint(course_id: int, db: Session = Depends(get_db)):
    
    return delete_course(course_id, db)

@router.get("/all", summary="Get all courses with modules and lessons")
def list_all_courses_with_content(db: Session = Depends(get_db)):
    return get_all_courses_with_content(db)


# --------------------get endpoint-------------------- #
@router.get("/{course_id}", summary="Get a single published course by ID")
def get_course(course_id: int, db: Session = Depends(get_db)):
    return get_course_by_id(course_id, db)






@router.get("/unpublished/all", summary="Get all unpublished courses")
def list_unpublished_courses(db: Session = Depends(get_db)):
    return get_all_unpublished_courses(db)


@router.put("/{course_id}/status", summary="Update course publish status (Admin only)")
def change_course_status(
    course_id: int,
    new_status: PublishStatusEnum = Query(..., description="New status: draft, published, unpublished"),
    db: Session = Depends(get_db),
    user = Depends(role_checker([UserRole.admin]))  # ✅ JWT user
):
    """
    Admin updates a course's publish status.
    Requires valid JWT and admin role.
    """
   
    return update_course_status(db, course_id, new_status, user)