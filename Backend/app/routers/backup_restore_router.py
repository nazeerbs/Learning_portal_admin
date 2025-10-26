from fastapi import APIRouter, HTTPException, Form
from app.utils.backup_restore_utils import (
    backup_postgres,
    restore_postgres,
    cleanup_old_backups,
    cleanup_old_files
)

# Create one router for all backup + restore related routes
router = APIRouter(prefix="/database", tags=["Database Management"])

# -------------------------------
# 📦 Create PostgreSQL Backup
# -------------------------------
@router.post("/backup", summary="Create and upload PostgreSQL backup to MinIO")
def create_backup():
    """
    Creates a PostgreSQL backup file and uploads it to MinIO.
    """
    try:
        backup_file = backup_postgres()
        return {
            "message": "✅ Backup created and uploaded to MinIO successfully.",
            "file": backup_file
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Backup failed: {str(e)}")


# -------------------------------
# 🔄 Restore Database
# -------------------------------
@router.post("/restore", summary="Restore PostgreSQL database from backup")
def restore_database(
    backup_file: str = Form(...),
    from_minio: bool = Form(False)
):
    """
    Restores the PostgreSQL database from a backup file.
    If 'from_minio' is True, the file is downloaded from MinIO first.
    """
    try:
        restore_postgres(backup_file, fetch_from_minio=from_minio)
        source = "MinIO" if from_minio else "local"
        return {"message": f"✅ Database restored successfully from {source}: {backup_file}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Restore failed: {str(e)}")


# -------------------------------
# 🧹 Cleanup Old Backups and Files
# -------------------------------
@router.delete("/cleanup", summary="Remove old backups and uploaded files")
def cleanup_old_data():
    """
    Deletes old local backup and uploaded files
    based on the retention settings in config.py.
    """
    try:
        cleanup_old_backups()
        cleanup_old_files()
        return {"message": "🧹 Old backups and uploaded files cleaned successfully."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Cleanup failed: {str(e)}")
