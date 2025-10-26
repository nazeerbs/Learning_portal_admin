from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from pydantic import EmailStr
from app import deps, security
from app.basemodels import User, Token, UserVerifyOTP, UserCreate
from app.crud import user as user_crud
import mailer

router = APIRouter()

@router.post("/register", response_model=User, status_code=status.HTTP_201_CREATED)
def register_user(
    user_in: UserCreate,
    *,
    db: Session = Depends(deps.get_db),
    background_tasks: BackgroundTasks
):
    user = user_crud.get_user_by_email(db, email=user_in.email)
    if user:
        raise HTTPException(status_code=400, detail="A user with this email already exists.")
    new_user = user_crud.create_user(db=db, user=user_in)
    background_tasks.add_task(mailer.send_new_account_email, email_to=new_user.email)
    return new_user

@router.get("/verify-email/", status_code=status.HTTP_200_OK)
def verify_email(token: str, db: Session = Depends(deps.get_db)):
    email = security.verify_email_token(token)
    if not email:
        raise HTTPException(status_code=400, detail="Invalid or expired token.")
    user = user_crud.get_user_by_email(db, email=email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    if user.is_active:
        return {"msg": "Account already activated."}
    user.is_active = True
    db.add(user)
    db.commit()
    return {"msg": "Account activated successfully. You can now log in."}

@router.post("/token")
def login_for_access_token(
    db: Session = Depends(deps.get_db),
    form_data: OAuth2PasswordRequestForm = Depends(),
    background_tasks: BackgroundTasks = BackgroundTasks()
):
    user = user_crud.get_user_by_email(db, email=form_data.username)
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Account is inactive. Please verify your email first.")
    if user.is_2fa_enabled:
        otp_code = user_crud.set_otp_for_user(db=db, user=user)
        background_tasks.add_task(mailer.send_otp_email, email_to=user.email, otp_code=otp_code)
        return {"status": "2fa_required", "message": "An OTP has been sent to your email."}
    else:
        access_token = security.create_access_token(data={"sub": user.email, "role": user.role.value})
        return Token(access_token=access_token, token_type="bearer")

@router.post("/token/verify-2fa", response_model=Token)
def verify_login_otp(
    otp_in: UserVerifyOTP,
    *,
    db: Session = Depends(deps.get_db)
):
    user = user_crud.verify_user_otp(db=db, email=otp_in.email, otp=otp_in.otp)
    if not user:
        raise HTTPException(status_code=400, detail="Invalid OTP or OTP has expired.")
    access_token = security.create_access_token(data={"sub": user.email, "role": user.role.value})
    return Token(access_token=access_token, token_type="bearer")

@router.post("/resend-verification/", status_code=status.HTTP_202_ACCEPTED)
def resend_verification_email(
    email: EmailStr,
    *,
    db: Session = Depends(deps.get_db),
    background_tasks: BackgroundTasks
):
    user = user_crud.get_user_by_email(db, email=email)
    if user and not user.is_active:
        background_tasks.add_task(mailer.send_new_account_email, email_to=user.email)
    return {"msg": "If an account with that email exists and is inactive, a new verification link has been sent."}

@router.post("/password-recovery/{email}", status_code=status.HTTP_202_ACCEPTED)
def recover_password(
    email: str,
    *,
    db: Session = Depends(deps.get_db),
    background_tasks: BackgroundTasks
):
    user = user_crud.get_user_by_email(db, email=email)
    if user:
        background_tasks.add_task(mailer.send_reset_password_email, email_to=user.email)
    return {"msg": "If an account with that email exists, a password reset link has been sent."}

@router.post("/reset-password/")
def reset_password(
    token: str,
    new_password: str,
    *,
    db: Session = Depends(deps.get_db)
):
    email = security.verify_password_reset_token(token)
    if not email:
        raise HTTPException(status_code=400, detail="Invalid or expired token.")
    user = user_crud.get_user_by_email(db, email=email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    user_crud.update_password(db=db, db_user=user, new_password=new_password)
    return {"msg": "Password updated successfully."}