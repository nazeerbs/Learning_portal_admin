from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import deps
from app import Base as models
from app import basemodels as schemas
from app.crud import user as user_crud

router = APIRouter()

@router.get("/users/", response_model=List[schemas.User])
def read_users(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.role_checker([models.UserRole.admin]))
):
    users = user_crud.get_users(db, skip=skip, limit=limit)
    return users

@router.put("/users/{user_id}", response_model=schemas.User)
def update_user_by_admin(
    user_id: int,
    user_in: schemas.UserUpdate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.role_checker([models.UserRole.admin]))
):
    db_user = user_crud.get_user(db, user_id=user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found.")
    updated_user = user_crud.update_user(db=db, db_user=db_user, user_in=user_in)
    return updated_user

@router.delete("/users/{user_id}", response_model=schemas.User)
def delete_user_by_admin(
    user_id: int,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.role_checker([models.UserRole.admin]))
):
    deleted_user = user_crud.delete_user(db, user_id=user_id)
    if not deleted_user:
        raise HTTPException(status_code=404, detail="User not found.")
    return deleted_user