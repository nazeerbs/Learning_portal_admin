from fastapi import APIRouter, UploadFile, File
from app.utils.minio_client import upload_file
import os

router = APIRouter(prefix="/upload", tags=["File Upload"])

UPLOAD_DIR = "uploaded_files"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/")
def upload_course_file(file: UploadFile = File(...)):
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as f:
        f.write(file.file.read())

    object_name = f"course_files/{file.filename}"
    upload_file(file_path, object_name)
    return {"filename": file.filename, "message": "Uploaded to MinIO"}
