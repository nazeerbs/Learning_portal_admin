from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone
from app.Base import User
from app.basemodels import UserCreate, UserUpdate
from app.security import get_password_hash, verify_password, generate_otp

def get_user(db: Session, user_id: int) -> User | None:
    return db.query(User).filter(User.id == user_id).first()

def get_user_by_email(db: Session, email: str) -> User | None:
    return db.query(User).filter(User.email == email).first()

def get_users(db: Session, skip: int = 0, limit: int = 100) -> list[User]:
    return db.query(User).offset(skip).limit(limit).all()

def create_user(db: Session, user: UserCreate) -> User:
    hashed_password = get_password_hash(user.password)
    db_user = User(
        email=user.email,
        hashed_password=hashed_password,
        role=user.role,
        first_name=user.first_name,
        last_name=user.last_name,
        is_active=False
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def authenticate_user(db: Session, email: str, password: str) -> User | None:
    user = get_user_by_email(db, email=email)
    if not user or not verify_password(password, user.hashed_password) or not user.is_active:
        return None
    return user

def set_otp_for_user(db: Session, user: User) -> str:
    otp_code = generate_otp()
    user.otp = otp_code
    user.otp_expires_at = datetime.now(timezone.utc) + timedelta(minutes=10)
    db.add(user)
    db.commit()
    db.refresh(user)
    return otp_code

def verify_user_otp(db: Session, email: str, otp: str) -> User | None:
    user = get_user_by_email(db, email=email)
    if (
        user and user.otp == otp and user.otp_expires_at and 
        user.otp_expires_at > datetime.now(timezone.utc)
    ):
        user.otp = None
        user.otp_expires_at = None
        db.add(user)
        db.commit()
        return user
    return None

def update_user(db: Session, db_user: User, user_in: UserUpdate) -> User:
    update_data = user_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_user, field, value)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def update_password(db: Session, db_user: User, new_password: str) -> User:
    hashed_password = get_password_hash(new_password)
    db_user.hashed_password = hashed_password
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def delete_user(db: Session, user_id: int) -> User | None:
    db_user = db.query(User).filter(User.id == user_id).first()
    if db_user:
        db.delete(db_user)
        db.commit()
    return db_user