from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.crud import video_crud as crud
from app import basemodels as schemas
from ..deps import get_db
from ..Base import Video


router = APIRouter()

@router.get('', response_model=List[schemas.VideoOut])
def list_videos(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    vids = db.query(crud.__import__('builtins')).all() if False else db.query.__self__ if False else db.query
    # simple query directly
    #from ..Base import Video
    return db.query(Video).offset(skip).limit(limit).all()

@router.post('', response_model=schemas.VideoOut)
def create_video(v: schemas.VideoCreate, db: Session = Depends(get_db)):
    return crud.create_video(db, v)

@router.get('/{video_id}', response_model=schemas.VideoOut)
def get_video(video_id: int, db: Session = Depends(get_db)):
    #from ..Base import Video
    vid = db.query(Video).filter(Video.id==video_id).first()
    if not vid:
        raise HTTPException(status_code=404, detail='Video not found')
    return vid

@router.put('/{video_id}', response_model=schemas.VideoOut)
def update_video(video_id: int, data: schemas.VideoCreate, db: Session = Depends(get_db)):
    updated = crud.update_video(db, video_id, data.dict(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=404, detail='Video not found')
    return updated

@router.delete('/{video_id}')
def delete_video(video_id: int, db: Session = Depends(get_db)):
    ok = crud.delete_video(db, video_id)
    if not ok:
        raise HTTPException(status_code=404, detail='Video not found')
    return {'deleted': True}
