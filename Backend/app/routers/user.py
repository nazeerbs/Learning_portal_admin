from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from app import deps
from app import Base as models
from app import basemodels as schemas
from app.crud import user as user_crud
from app.security import verify_password
import mailer

router = APIRouter()

@router.get("/me", response_model=schemas.User)
def read_users_me(current_user: models.User = Depends(deps.get_current_user)):
    return current_user

@router.put("/me/password", status_code=status.HTTP_204_NO_CONTENT)
def update_current_user_password(
    password_in: schemas.UserUpdatePassword,
    *,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
    background_tasks: BackgroundTasks
):
    if not verify_password(password_in.old_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect old password.")
    user_crud.update_password(db=db, db_user=current_user, new_password=password_in.new_password)
    background_tasks.add_task(mailer.send_password_changed_notice_email, email_to=current_user.email)

@router.post("/me/enable-2fa", status_code=status.HTTP_200_OK)
def enable_two_factor_auth(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    if current_user.is_2fa_enabled:
        raise HTTPException(status_code=400, detail="2FA is already enabled.")
    current_user.is_2fa_enabled = True
    db.add(current_user)
    db.commit()
    return {"message": "Two-Factor Authentication has been enabled."}

@router.post("/me/disable-2fa", status_code=status.HTTP_200_OK)
def disable_two_factor_auth(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user)
):
    if not current_user.is_2fa_enabled:
        raise HTTPException(status_code=400, detail="2FA is not enabled.")
    current_user.is_2fa_enabled = False
    db.add(current_user)
    db.commit()
    return {"message": "Two-Factor Authentication has been disabled."}