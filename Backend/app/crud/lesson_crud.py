from fastapi import APIRouter, Response, UploadFile, File, Depends, HTTPException, Query
import subprocess
import whisper
import os
from datetime import datetime
from fastapi import BackgroundTasks
from typing import Text
from app.Base import Module,Lesson
from sqlalchemy.orm import Session,joinedload
from app.deps import get_db
from app.utils.libretranslate_client import translate_text
from app.basemodels import SubtitleSchema
from app.utils.subtitle_utils import segments_to_vtt,generate_subtitles_background




# Mapping of extensions to content types
EXTENSION_MAP = {
    "mp4": "video",
    "mov": "video",
    "avi": "video",
    "mkv": "video",
    "pdf": "document",
    "doc": "document",
    "docx": "document",
    "txt": "text",
    "png": "image",
    "jpg": "image",
    "jpeg": "image",
    "gif": "image"
}













# -----------------------------
# Upload Video & Generate Subtitles
# -----------------------------

def save_lesson_video(db: Session, module_id: int, file, lesson_id: int = None, description: str = None):
    """
    Save uploaded lesson video/file and create or update Lesson record.
    
    Args:
        db (Session): SQLAlchemy session
        module_id (int): Module ID the lesson belongs to
        file (UploadFile): Uploaded file object
        lesson_id (int, optional): If provided, updates existing lesson
        description (str, optional): Lesson description to save
    
    Returns:
        Tuple: (lesson object, saved file path, content_type)
    """
    # Check if module exists
    module = db.query(Module).filter(Module.id == module_id).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")

    # Save file to disk
    upload_dir = os.path.join("uploads", "lessons")
    os.makedirs(upload_dir, exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    filename = f"{timestamp}_{file.filename}"
    file_path = os.path.join(upload_dir, filename)

    with open(file_path, "wb") as buffer:
        buffer.write(file.file.read())

    # Determine content type
    ext = os.path.splitext(file.filename)[1].lower().replace(".", "")
    content_type = EXTENSION_MAP.get(ext, "other")

    # Create or update lesson
    if lesson_id:
        lesson = db.query(Lesson).filter(Lesson.id == lesson_id, Lesson.module_id == module_id).first()
        if not lesson:
            raise HTTPException(status_code=404, detail="Lesson not found in this module")
        lesson.title = os.path.splitext(file.filename)[0]
        lesson.content_type = content_type
        
        lesson.content_url = f"/{file_path}"
        lesson.language = "en"
        if description is not None:
            lesson.description = description
        lesson.updated_at = datetime.utcnow()
    else:
        lesson = Lesson(
            module_id=module_id,
            title=os.path.splitext(file.filename)[0],
            content_type=content_type,
            content_url=f"/{file_path}",
            language="en",
            description=description,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        db.add(lesson)

    db.commit()
    db.refresh(lesson)

    return lesson, file_path, content_type

def delete_lesson(lesson_id: int, db: Session):
    """
    Delete a lesson by ID and remove associated file if exists.
    """
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise Exception(f"Lesson with ID {lesson_id} not found")

    # Delete file from storage
    if lesson.content_url:
        file_path = lesson.content_url.lstrip("/")
        if os.path.exists(file_path):
            os.remove(file_path)

    db.delete(lesson)
    db.commit()
    return {"message": f"Lesson with ID {lesson_id} deleted successfully"}



def get_all_lessons(db: Session):
    """
    Retrieve all lessons with related files and subtitles.
    """
    lessons = db.query(Lesson).options(
        # joinedload(Lesson.files),
        joinedload(Lesson.subtitles)
    ).all()

    if not lessons:
        raise HTTPException(status_code=404, detail="No lessons found")

    result = []
    for lesson in lessons:
        result.append({
            "id": lesson.id,
            "title": lesson.title,
            "description":lesson.description,
            "content_type": lesson.content_type,
            "content_url": lesson.content_url,
            "language": lesson.language,
            "module_id": lesson.module_id,
            # "files": [
            #     {"id": f.id, "file_name": f.file_name, "file_url": f.file_url}
            #     for f in lesson.files or []
            # ],
            
            "created_at": lesson.created_at,
            "updated_at": lesson.updated_at
        })
    return result


def get_lesson_by_id(lesson_id: int, db: Session):
    """
    Retrieve a single lesson by ID with related files and subtitles.
    """
    lesson = db.query(Lesson).options(
        # joinedload(Lesson.files),
        joinedload(Lesson.subtitles)
    ).filter(Lesson.id == lesson_id).first()

    if not lesson:
        raise HTTPException(status_code=404, detail=f"Lesson with ID {lesson_id} not found")

    return {
        "id": lesson.id,
        "title": lesson.title,
        "description":lesson.description,
        "content_type": lesson.content_type,
        "content_url": lesson.content_url,
        "language": lesson.language,
        "module_id": lesson.module_id,
        # "files": [
        #     {"id": f.id, "file_name": f.file_name, "file_url": f.file_url}
        #     for f in lesson.files or []
        # ],
        
        "created_at": lesson.created_at,
        "updated_at": lesson.updated_at
    }
