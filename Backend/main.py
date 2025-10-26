from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi import APIRouter
from app.database import engine
from app.Base import Base
from app import sockets
import os
from app.routers import videos, notifications, jitsi_token
# --- Import all routers from all tasks using the clean naming convention ---

from app.routers import (
    # Task 1: User & Role Management
    auth, 
    admin, 
    user,
# Task 2: Course & Content Administration
    courses_routes, 
    modules_routes,
    lesson_router,
    materials_router,
    project_router, 
    upload_router,
    files_router,
# Task 3: Assignments & Certifications
    assignments,
    submissions,
    certificates,
# Task 4: Chatbot
    chatbot,
# Task 5: Database Backup/Restore
    backup_restore_router,vector_routes

)    
# This single command creates all tables from all tasks defined in Base.py
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="GenAI99 Unified Backend",
    description="The single, consolidated API for the entire GenAI99 platform.",
    version="1.0.0"
)

# Add CORS middleware
origins = ["http://localhost:3000"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create a single main router for versioning

api_router = APIRouter()


# --- Include all routers with clean prefixes and tags ---

# User & Auth Routers
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(admin.router, prefix="/admin", tags=["Admin"])
api_router.include_router(user.router, prefix="/users", tags=["Users"])

# Course & Content Routers
api_router.include_router(courses_routes.router, prefix="/courses", tags=["Courses"])
api_router.include_router(modules_routes.router, prefix="/modules", tags=["Module"])
api_router.include_router(lesson_router.router, prefix="/lessons", tags=["Lessons"])
api_router.include_router(materials_router.router, prefix="/materials", tags=["Materials"])
api_router.include_router(project_router.router, prefix="/projects", tags=["Projects"])

# Assignment & Certification Routers
api_router.include_router(assignments.router, prefix="/assignments", tags=["Assignments"])
api_router.include_router(submissions.router, prefix="/submissions", tags=["Submissions"])
api_router.include_router(certificates.router, prefix="/certificates", tags=["Certificates"])

# Chatbot Router
api_router.include_router(chatbot.router, prefix="/chat", tags=["Chatbot"])

# Utility Routers
api_router.include_router(upload_router.router, prefix="/upload", tags=["File Upload"])
api_router.include_router(files_router.router, prefix="/files", tags=["Backup Files get from minio"])
api_router.include_router(backup_restore_router.router, prefix="/database", tags=["Database Management"])
api_router.include_router(vector_routes.router, prefix="/vector", tags=["Vector Management"])

api_router.include_router(videos.router, prefix='/videos', tags=['videos'])
api_router.include_router(notifications.router, prefix='/notifications', tags=['notifications'])
api_router.include_router(jitsi_token.router, prefix='/jitsi', tags=['jitsi'])

# Mount Socket.IO ASGI app at /ws
app.mount('/ws', sockets.sio_app)

# Mount the versioned router onto the main application
app.include_router(api_router, prefix="/api/v1")

@app.get("/", tags=["Health Check"])
def read_root():
    """A simple health check endpoint to confirm the API is running."""
    return {"status": "ok", "message": "Welcome to the GenAI99 API"} 