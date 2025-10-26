from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import PostgresDsn, validator
from typing import Optional
from pathlib import Path
import os

# This robust path calculation is the best approach
env_path = Path(__file__).parent.parent / ".env"


class Settings(BaseSettings):
    # --- DATABASE SETTINGS ---
    DATABASE_URL: Optional[PostgresDsn] = None
    DB_HOST: Optional[str] = None
    DB_PORT: Optional[int] = None
    DB_USER: Optional[str] = None
    DB_PASSWORD: Optional[str] = None
    DB_NAME: Optional[str] = None

    @validator("DATABASE_URL", pre=True, always=True)
    def assemble_db_connection_if_not_provided(cls, v: Optional[str], values: dict) -> str:
        if isinstance(v, str) and v:
            return v
        
        db_user = values.get("DB_USER")
        db_password = values.get("DB_PASSWORD")
        db_host = values.get("DB_HOST")
        db_port = values.get("DB_PORT")
        db_name = values.get("DB_NAME")

        if all([db_user, db_password, db_host, db_port, db_name]):
            return str(PostgresDsn.build(
                scheme="postgresql+psycopg2",
                username=db_user,
                password=db_password,
                host=db_host,
                port=db_port,
                path=f"/{db_name}",
            ))
        
        raise ValueError("Database credentials are not set correctly.")

    # --- SECURITY & AUTHENTICATION SETTINGS ---
    SECRET_KEY: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    ALGORITHM: str = "HS256"
    
    # --- EMAIL SETTINGS ---
    SMTP_HOST: str
    SMTP_PORT: int
    SMTP_USER: str
    SMTP_PASSWORD: str
    EMAILS_FROM_EMAIL: str
    
    # --- APP URL SETTINGS ---
    FRONTEND_URL: str
    
    # --- TOKEN EXPIRATION SETTINGS ---
    EMAIL_VERIFICATION_TOKEN_EXPIRE_HOURS: int = 24
    PASSWORD_RESET_TOKEN_EXPIRE_MINUTES: int = 30

    # We make it Optional so the app doesn't crash if it's not in the .env file.API_URL: Optional[str] = None



    

    # --- NEW: GEMINI CHATBOT SETTINGS ---
    GEMINI_API_KEY: Optional[str] = None

 # These are likely for a real-time communication/notification service
    JITSI_BASE_URL: Optional[str] = 'https://meet.jit.si'
    NOTIFICATION_SCHEDULE_SECONDS: Optional[int] = 60
    JWT_SECRET: Optional[str] = None
    
    # --- CONFIGURATION TO LOAD FROM .env FILE ---
    model_config = SettingsConfigDict(env_file=env_path, env_file_encoding='utf-8',extra="ignore" )


# A single settings object for the entire application
# 
settings = Settings()


