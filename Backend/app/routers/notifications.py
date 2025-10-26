from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import basemodels as schemas
from app.crud import video_crud as crud
from app.Base import Notification
from ..deps import get_db


router = APIRouter()

# ----------------------------------------
# LIST NOTIFICATIONS
# ----------------------------------------
@router.get('', response_model=List[schemas.NotificationOut])
def list_notifications(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(Notification).order_by(Notification.created_at.desc()).offset(skip).limit(limit).all()


# ----------------------------------------
# CREATE NOTIFICATION (async)
# ----------------------------------------
@router.post('', response_model=schemas.NotificationOut)
async def create_notification(n: schemas.NotificationCreate, db: Session = Depends(get_db)):
    notif = Notification(**n.dict())
    # Await the async CRUD function
    return await crud.create_notification(db, notif)


# ----------------------------------------
# UPDATE NOTIFICATION
# ----------------------------------------
@router.put('/{id}', response_model=schemas.NotificationOut)
def update_notification(id: int, n: schemas.NotificationCreate, db: Session = Depends(get_db)):
    notif = db.query(Notification).filter(Notification.id == id).first()
    if not notif:
        raise HTTPException(status_code=404, detail='Notification not found')

    notif.message = n.message
    notif.extra_data = n.extra_data
    notif.is_read = n.is_read

    db.add(notif)
    db.commit()
    db.refresh(notif)
    return notif


# ----------------------------------------
# DELETE NOTIFICATION
# ----------------------------------------
@router.delete('/{id}')
def delete_notification(id: int, db: Session = Depends(get_db)):
    notif = db.query(Notification).filter(Notification.id == id).first()
    if not notif:
        raise HTTPException(status_code=404, detail='Notification not found')
    db.delete(notif)
    db.commit()
    return {'deleted': True}

 