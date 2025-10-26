import os
from minio import Minio, S3Error

from dotenv import load_dotenv
load_dotenv()

MINIO_ENDPOINT = os.getenv("MINIO_ENDPOINT")
MINIO_ACCESS_KEY = os.getenv("MINIO_ACCESS_KEY")
MINIO_SECRET_KEY = os.getenv("MINIO_SECRET_KEY")
MINIO_BUCKET = os.getenv("MINIO_BUCKET")

client = Minio(
    MINIO_ENDPOINT,
    access_key=MINIO_ACCESS_KEY,
    secret_key=MINIO_SECRET_KEY,
    secure=False
)


def create_bucket(bucket_name=MINIO_BUCKET):
    if not client.bucket_exists(bucket_name):
        client.make_bucket(bucket_name)

def upload_file(file_path, object_name, bucket_name=MINIO_BUCKET):
    create_bucket(bucket_name)
    client.fput_object(bucket_name, object_name, file_path)

def list_files_in_minio(prefix=""):
    objects = client.list_objects(MINIO_BUCKET, prefix=prefix, recursive=True)
    return [obj.object_name for obj in objects]

def download_file_from_minio(remote_path, local_dir):
    os.makedirs(local_dir, exist_ok=True)
    local_file = os.path.join(local_dir, os.path.basename(remote_path))
    client.fget_object(MINIO_BUCKET, remote_path, local_file)
    return local_file
