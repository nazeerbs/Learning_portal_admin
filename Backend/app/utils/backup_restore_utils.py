import os, datetime, subprocess
from .minio_client import upload_file,download_file_from_minio
from dotenv import load_dotenv

load_dotenv()

DB_HOST = os.getenv("DB_HOST")
DB_PORT = os.getenv("DB_PORT")
DB_NAME = os.getenv("DB_NAME")
DB_USER = os.getenv("DB_USER")
DB_PASSWORD = os.getenv("DB_PASSWORD")
CLEANUP_BACKUP_DAYS = int(os.getenv("CLEANUP_BACKUP_DAYS", 7))
CLEANUP_FILE_DAYS = int(os.getenv("CLEANUP_FILE_DAYS", 30))

BACKUP_DIR = "backups"
UPLOAD_DIR = "uploaded_files"
os.makedirs(BACKUP_DIR, exist_ok=True)
os.makedirs(UPLOAD_DIR, exist_ok=True)

def backup_postgres():
    timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_file = os.path.join(BACKUP_DIR, f"backup_{timestamp}.sql")
    os.environ["PGPASSWORD"] = DB_PASSWORD
    subprocess.run([
        "pg_dump",
        "-h", DB_HOST,
        "-p", DB_PORT,
        "-U", DB_USER,
        "-F", "c",
        "-b",
        "-v",
        "-f", backup_file,
        DB_NAME
    ], check=True)
    upload_file(backup_file, f"backups/{os.path.basename(backup_file)}")
    return backup_file





def restore_postgres(backup_file: str, fetch_from_minio: bool = False):
    if fetch_from_minio:
        backup_file = download_file_from_minio(backup_file, "backups")
    os.environ["PGPASSWORD"] = DB_PASSWORD
    subprocess.run([
        "pg_restore",
        "-h", DB_HOST,
        "-p", DB_PORT,
        "-U", DB_USER,
        "-d", DB_NAME,
        "-c",
        "-v",
        "--if-exists",
        backup_file
    ], check=True)


def cleanup_old_backups(days=CLEANUP_BACKUP_DAYS):
    """
    Delete local backup files older than given days.
    """
    now = datetime.datetime.now()
    for filename in os.listdir(BACKUP_DIR):
        file_path = os.path.join(BACKUP_DIR, filename)
        if os.path.isfile(file_path):
            file_mtime = datetime.datetime.fromtimestamp(os.path.getmtime(file_path))
            if (now - file_mtime).days > days:
                os.remove(file_path)
                print(f"🗑️ Deleted old backup: {filename}")

def cleanup_old_files(days=CLEANUP_FILE_DAYS):
    """
    Delete uploaded files older than given days.
    """
    now = datetime.datetime.now()
    for filename in os.listdir(UPLOAD_DIR):
        file_path = os.path.join(UPLOAD_DIR, filename)
        if os.path.isfile(file_path):
            file_mtime = datetime.datetime.fromtimestamp(os.path.getmtime(file_path))
            if (now - file_mtime).days > days:
                os.remove(file_path)
                print(f"🗑️ Deleted old file: {filename}")
