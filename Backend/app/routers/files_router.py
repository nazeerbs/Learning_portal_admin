from fastapi import APIRouter, Depends
from typing import List
from app import deps
from app import Base as models
from app.utils.minio_client import list_files_in_minio

router = APIRouter(prefix="/files", tags=["Backup Files get from minio"])

@router.get("/")
def get_backup_files(prefix: str = ""):
    files = list_files_in_minio(prefix)
    return {"files": files}
