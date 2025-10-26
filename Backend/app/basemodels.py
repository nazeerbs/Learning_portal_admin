from pydantic import BaseModel, Field, ConfigDict, EmailStr, StringConstraints, field_validator, model_validator
from typing import Optional,List,Dict,Text
from enum import Enum
from datetime import datetime
from .Base import MaterialStatusEnum, PublishStatusEnum
import re
from typing import Annotated
from .Base import UserRole
from typing import Optional, Any



# --- USER & AUTH SCHEMAS ---
class UserBase(BaseModel):
    email: EmailStr

class User(UserBase):
    id: int
    first_name: str
    last_name: str
    role: UserRole
    is_active: bool
    is_2fa_enabled: bool
    model_config = ConfigDict(from_attributes=True)

class UserCreate(UserBase):
    first_name: str
    last_name: str
    password: Annotated[str, StringConstraints(min_length=8, max_length=72)]
    password_confirm: str
    role: UserRole = UserRole.learner

    @field_validator("password")
    def validate_password_complexity(cls, value):
        if not re.search(r"[a-z]", value): raise ValueError("Password must contain a lowercase letter")
        if not re.search(r"[A-Z]", value): raise ValueError("Password must contain an uppercase letter")
        if not re.search(r"[0-9]", value): raise ValueError("Password must contain a number")
        if not re.search(r"[!@#$%^&*(),.?\":{}|<>]", value): raise ValueError("Password must contain a special character")
        return value
    
    @model_validator(mode='after')
    def check_passwords_match(self) -> 'UserCreate':
        if self.password is not None and self.password_confirm is not None and self.password != self.password_confirm:
            raise ValueError("Passwords do not match")
        return self

class UserUpdate(BaseModel):
    email: EmailStr | None = None
    role: UserRole | None = None
    is_active: bool | None = None

class UserUpdatePassword(BaseModel):
    old_password: str
    new_password: Annotated[str, StringConstraints(min_length=8, max_length=72)]

class UserVerifyOTP(BaseModel):
    email: EmailStr
    otp: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: str | None = None
    role: str | None = None

# ===============================================================
# COURSE & CONTENT SCHEMAS
# ===============================================================

class CourseBase(BaseModel):
    """
    Base Pydantic model for Course data validation and serialization.
    """
    title: str = Field(..., min_length=3, max_length=100)
    description: Optional[str] = Field(None, max_length=1000)
    language: Optional[str] = Field("en", max_length=10)
class CourseUpdate(CourseBase):
    pass 
    
class CourseStatusFilter(str, Enum):
    published = "published"
    draft = "draft"
    unpublished = "unpublished"
    all = "all"

class LessonStatus(str, Enum):
    pending = "pending"
    completed = "completed"
    failed = "failed"

# ---------------module -----------

class ModuleCreate(BaseModel):
    title: str
    description: Optional[str] = None
    position: int = 0

class ModuleUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    position: Optional[int] = None

class ModuleSchema(BaseModel):
    id: int
    course_id: int
    title: str
    description: Optional[str]
    position: int

    class Config:
        orm_mode = True  # Important for SQLAlchemy models

# ------------------lesson -------------------#

# ---------------------------
# Lesson File Schema
# ---------------------------

class LessonFileBase(BaseModel):
    file_name: str
    file_url: str


class LessonFileCreate(LessonFileBase):
    pass


class LessonFile(LessonFileBase):
    id: int
    status: str
    uploaded_at: datetime

    class Config:
        orm_mode = True


# ---------------------------
# Lesson Schema
# ---------------------------

class LessonBase(BaseModel):
    title: str
    description: Optional[Text] = None
    video_url: Optional[str] = None
    subtitle_url: Optional[str] = None
    transcript_url: Optional[str] = None
    translated_subtitles: Optional[dict] = None  # e.g. {"hi": "url", "fr": "url"}
    content_type: Optional[str] = "video"  # e.g. video/pdf/quiz/text
    duration: Optional[int] = None  # duration in seconds


class LessonCreate(LessonBase):
    module_id: int


class LessonUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[Text] = None
    video_url: Optional[str] = None
    content_type: Optional[str] = None
    


class Lesson(LessonBase):
    id: int
    module_id: int
    created_at: datetime
    updated_at: datetime
    files: List[LessonFile] = []

    class Config:
        orm_mode = True

# Schema for a single subtitle entry
class SubtitleSchema(BaseModel):
    lesson_id: int
    subtitle_text: str
    language: str
    status: str
    created_at: datetime

    class Config:
        orm_mode = True

# Schema for the full subtitle generation result
class SubtitleGenerationResultSchema(BaseModel):
    lesson_id: int
    summary: Dict[str, str]  # e.g., {"en": "completed", "hi": "fallback"}
    subtitles: Optional[List[SubtitleSchema]] = None


# ---- material-------

class MaterialCreate(BaseModel):
    module_id: Optional[int] = None
    lesson_id: Optional[int] = None
    file_name: str
    file_url: str
    mime_type: Optional[str] = None

class MaterialUpdate(BaseModel):
    status: MaterialStatusEnum 

class MaterialResponse(BaseModel):
    id: int
    file_name: str
    file_url: str
    status: MaterialStatusEnum
    uploaded_at: datetime
    preview_url: Optional[str] = None

    model_config = {
        "from_attributes": True  # <-- enables from_orm() in Pydantic v2
    }

class ProjectFileResponse(BaseModel):
    file_name: str
    file_url: str

class ProjectCreate(BaseModel):
    course_id: int
    title: str
    description: Optional[str] = ""
    requirements: Optional[str] = ""
    due_date: Optional[datetime] = None
    files: Optional[List[str]] = []

class ProjectResponse(BaseModel):
    id: int
    course_id: int
    title: str
    description: Optional[str]
    requirements: Optional[str]
    due_date: Optional[datetime]
    files: List[ProjectFileResponse] = []

    class Config:
        orm_mode = True



# -----------------------  Asssignment  schemas------------------------------
class AssignmentOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    due_date: datetime
    course: str

    class Config:
        from_attributes = True

class SubmissionOut(BaseModel):
    id: int
    assignment_id: int
    student_id: int
    file_url: str
    grade: Optional[str]
    plagiarism_score: int
    submitted_at: datetime

    class Config:
        from_attributes = True

class CertificateOut(BaseModel):
    id: int
    student_id: int
    assignment_id: int
    certificate_url: str
    issued_at: datetime

    class Config:
        from_attributes = True

#=== vedios schema =======
 


class VideoCreate(BaseModel):
    title: str
    description: Optional[str] = None
    file_name: Optional[str] = None
    size_bytes: Optional[int] = None
    mimetype: Optional[str] = None
    storage_url: Optional[str] = None


class VideoOut(VideoCreate):
    id: int
    created_at: Optional[datetime]  # ✅ Fix: datetime, not str

    class Config:
        from_attributes = True  # ✅ Replaces orm_mode=True in Pydantic v2


class NotificationCreate(BaseModel):
    message: str
    extra_data: Optional[Any] = None
    is_read: Optional[bool] = False


class NotificationOut(NotificationCreate):
    id: int
    created_at: Optional[datetime]  # ✅ Fix: datetime, not str

    class Config:
        from_attributes = True  # ✅ Replaces orm_mode=True

 