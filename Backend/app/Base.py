import enum
from datetime import datetime, timezone
from sqlalchemy import (Column, Integer, String, Text, DateTime, Enum, ForeignKey)
from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, ForeignKey, JSON, BigInteger
from sqlalchemy.sql import func
from sqlalchemy import Column, Integer, String, Boolean, Enum as SQLAlchemyEnum, DateTime
from sqlalchemy.orm import relationship,declarative_base
#from app.database import Base
from app.database import engine
from sqlalchemy.orm import declarative_base 

Base = declarative_base()
# Create tables
Base.metadata.create_all(bind=engine)

#Base = declarative_base()

# --- ENUMS  user ---

class UserRole(str, enum.Enum):
    learner = "learner"
    instructor = "instructor"
    admin = "admin"
# ---------------- ENUMS ---------------- #
class PublishStatusEnum(str, enum.Enum):
    draft = "draft"
    unpublished = "unpublished"
    published = "published"

# -----------------------------
# Enums for Material Status
# -----------------------------
class MaterialStatusEnum(str, enum.Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"



# --- USER MODEL ---
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(SQLAlchemyEnum(UserRole), default=UserRole.learner, nullable=False)
    is_active = Column(Boolean, default=False)
    otp = Column(String(6), nullable=True)
    otp_expires_at = Column(DateTime(timezone=True), nullable=True)
    is_2fa_enabled = Column(Boolean, default=False)    

# ---------------- COURSE ---------------- #
class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, unique=True, nullable=False)
    description = Column(Text, default="")
    language = Column(String, default="en")
    publish_status = Column(Enum(PublishStatusEnum), default=PublishStatusEnum.draft)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationships
    modules = relationship("Module", back_populates="course", cascade="all, delete-orphan")
   
    projects = relationship("Project", back_populates="course", cascade="all, delete-orphan")

class Module(Base):
    __tablename__ = "modules"
    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id", ondelete="CASCADE"))
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    position = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    course = relationship("Course", back_populates="modules")
    lessons = relationship("Lesson", back_populates="module", cascade="all, delete-orphan")
    materials = relationship("Material", back_populates="module", cascade="all, delete-orphan")  # ✅ fixed


class Lesson(Base):
    __tablename__ = "lessons"
    id = Column(Integer, primary_key=True, index=True)
    module_id = Column(Integer, ForeignKey("modules.id", ondelete="CASCADE"))
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    content_url = Column(String, nullable=True)
    content_type = Column(String(50), default="video")
    language = Column(String(10), default="en")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    module = relationship("Module", back_populates="lessons")
    subtitles = relationship("LessonSubtitle", back_populates="lesson", cascade="all, delete-orphan")
    materials = relationship("Material", back_populates="lesson", cascade="all, delete-orphan")  # ✅ fixed
    

class LessonSubtitle(Base):
    __tablename__ = "lesson_subtitles"

    id = Column(Integer, primary_key=True, index=True)
    lesson_id = Column(Integer, ForeignKey("lessons.id", ondelete="CASCADE"))
    subtitle_text = Column(Text, nullable=False)
    language = Column(String(10), nullable=False)
    status = Column(String(20), nullable=False, default="generated")
    created_at = Column(DateTime, default=datetime.utcnow)

    lesson = relationship("Lesson", back_populates="subtitles")


# -----------------------------
# Material Table
# -----------------------------
class Material(Base):
    __tablename__ = "materials"

    id = Column(Integer, primary_key=True, index=True)
    file_name = Column(String, nullable=False)
    file_url = Column(String, nullable=False)
    mime_type = Column(String, nullable=True)
    status = Column(Enum(MaterialStatusEnum), default=MaterialStatusEnum.pending)
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    module_id = Column(Integer, ForeignKey("modules.id"), nullable=True)
    lesson_id = Column(Integer, ForeignKey("lessons.id"), nullable=True)

    # Relationships
    module = relationship("Module", back_populates="materials", lazy="joined", foreign_keys=[module_id])
    lesson = relationship("Lesson", back_populates="materials", lazy="joined", foreign_keys=[lesson_id])
    

class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id", ondelete="CASCADE"))
    title = Column(String(255), nullable=False)
    description = Column(Text, default="")
    requirements = Column(Text, default="")
    due_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    files = relationship("ProjectFile", back_populates="project", cascade="all, delete-orphan")
    course = relationship("Course", back_populates="projects")


class ProjectFile(Base):
    __tablename__ = "project_files"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id", ondelete="CASCADE"))
    file_name = Column(String, nullable=False)
    file_url = Column(String, nullable=False)
    status = Column(String, default="pending")
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("Project", back_populates="files")
#class User(Base):
   # __tablename__ = "users"

   # id = Column(Integer, primary_key=True, index=True)
    #username = Column(String, unique=True, index=True)
    
  #
  #   role = Column(String, default="student")  # admin, instructor, student





# ----------------------Assignment ---------------------------------------
class Assignment(Base):
    __tablename__ = "assignments"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text)
    due_date = Column(DateTime, nullable=False)
    course = Column(String, nullable=False)

    submissions = relationship("Submission", back_populates="assignment")


class Submission(Base):
    __tablename__ = "submissions"
    id = Column(Integer, primary_key=True, index=True)
    assignment_id = Column(Integer, ForeignKey("assignments.id"))
    student_id = Column(Integer, nullable=False)
    file_url = Column(String)
    grade = Column(String)
    plagiarism_score = Column(Integer, default=0)
    submitted_at = Column(DateTime, default=datetime.utcnow)

    assignment = relationship("Assignment", back_populates="submissions")


class Certificate(Base):
    __tablename__ = "certificates"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, nullable=False)
    assignment_id = Column(Integer, ForeignKey("assignments.id"))
    certificate_url = Column(String)
    issued_at = Column(DateTime, default=datetime.utcnow)

#---------vedios------
#class User(Base):
   # __tablename__ = 'users'
   # id = Column(Integer, primary_key=True, index=True)
   # username = Column(String(128), unique=True, #nullable=False)
   # email = Column(String(255), unique=True, nullable=True)
   # role = Column(String(50), default='admin')
   # created_at = Column(DateTime(timezone=True), server_default=func.now())

class Video(Base):
    __tablename__ = 'videos'
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    storage_url = Column(String(1024), nullable=True)
    file_name = Column(String(512), nullable=True)
    size_bytes = Column(BigInteger, nullable=True)
    mimetype = Column(String(100), nullable=True)
    owner_id = Column(Integer, ForeignKey('users.id'), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Notification(Base):
    __tablename__ = 'notifications'
    id = Column(Integer, primary_key=True, index=True)
    message = Column(String(1024), nullable=False)
    extra_data = Column(JSON, nullable=True)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
