from fastapi import APIRouter, UploadFile, File, BackgroundTasks, Query, Depends,HTTPException,Form
from sqlalchemy.orm import Session
from app.deps import get_db
from app.crud.lesson_crud import save_lesson_video,Lesson,delete_lesson,get_all_lessons,get_lesson_by_id
from app.Base import LessonSubtitle
from typing import Text
from app.basemodels import SubtitleSchema
import os
from app.utils.subtitle_utils import generate_subtitles_background

router = APIRouter(prefix="/lessons", tags=["Lessons"])

@router.post("/create/{module_id}")
def upload_lesson_video(
    module_id: int,
    description:str,
    background_tasks: BackgroundTasks,
   
    file: UploadFile = File(...),
    languages: str = Query("en,hi,fr,es",description="Comma-separated languages to translate, e.g., en,fr,hi,es"),
    db: Session = Depends(get_db)
):
    lesson, file_path, content_type = save_lesson_video(db, module_id, file,description=description)

    if content_type == "video":
        background_tasks.add_task(generate_subtitles_background, lesson.id, file_path, languages)
        subtitles_status = "processing"
    else:
        subtitles_status = "skipped"

    return {
        "message": "Lesson uploaded successfully",
        "lesson_id": lesson.id,
        "description":description,
        "content_url": lesson.content_url,
        "subtitles_status": subtitles_status
    }

@router.put("/update/{module_id}")
def upload_lesson_video(
    module_id: int,
    background_tasks: BackgroundTasks,
    description: str = Form(...),
    
    lesson_id: int = Query(None),
    file: UploadFile = File(...),
    languages: str = Query("en"),
    db: Session = Depends(get_db)
):
    # Save or update lesson video
    lesson, file_path, content_type = save_lesson_video(db, module_id, file, lesson_id)

    # ✅ Update lesson fields
    lesson.description = description
    lesson.content_url = file_path  # update video/file path

    db.commit()
    db.refresh(lesson)

    # ✅ Background subtitle generation if video
    if content_type == "video":
        background_tasks.add_task(generate_subtitles_background, lesson.id, file_path, languages)
        subtitles_status = "processing"
    else:
        subtitles_status = "skipped"

    return {
        "message": "Lesson updated successfully",
        "lesson_id": lesson.id,
        "module_id": module_id,
        "description": lesson.description,
        "content_url": lesson.content_url,
        "subtitles_status": subtitles_status
    }

@router.get("/all")
def get_all_lessons_api(db: Session = Depends(get_db)):
    """Get all lessons"""
    try:
        return get_all_lessons(db)
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/{lesson_id}")
def get_lesson_by_id_api(lesson_id: int, db: Session = Depends(get_db)):
    """Get lesson by ID"""
    try:
        return get_lesson_by_id(lesson_id, db)
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))
@router.get("/get-subtitles/{lesson_id}")
def get_subtitles(
    lesson_id: int,
    languages: str = Query("en,hi", description="Comma-separated list of languages"),
    background_tasks: BackgroundTasks = None,
    db: Session = Depends(get_db)
):
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    if lesson.content_type != "video":
        raise HTTPException(status_code=400, detail="Subtitles can only be generated for video lessons")

    file_path = lesson.content_url.lstrip("/")
    if not file_path or not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Video file not found on server")

    # if background_tasks:
    #     background_tasks.add_task(generate_subtitles_background, lesson_id, file_path, languages)
    # else:
    #     generate_subtitles_background(lesson_id, file_path, languages)

    # Return current subtitle status from DB
    subtitles = db.query(LessonSubtitle).filter(LessonSubtitle.lesson_id == lesson_id).all()
    return {
        
        "lesson_id": lesson.id,
        "subtitles": [SubtitleSchema.from_orm(sub) for sub in subtitles]
    }

@router.delete("/{lesson_id}", summary="Delete a lesson by ID")
def delete_lesson(lesson_id: int, db: Session = Depends(get_db)):
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    db.delete(lesson)
    db.commit()
    return {"message": f"Lesson {lesson_id} deleted successfully"}