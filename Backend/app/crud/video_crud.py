import asyncio
from sqlalchemy.orm import Session
from app import Base as models, basemodels as schemas, sockets
from app.deps import get_db


# ----------------------------------------
# VIDEO CRUD
# ----------------------------------------

def create_video(db: Session, video: schemas.VideoCreate):
    db_video = models.Video(**video.dict())
    db.add(db_video)
    db.commit()
    db.refresh(db_video)

    # Trigger auto-notification
    message = f"New video added: {db_video.title}"
    trigger_notification(db, message, {"video_id": db_video.id, "title": db_video.title})
    return db_video


def update_video(db: Session, video_id: int, data: dict):
    db_video = db.query(models.Video).filter(models.Video.id == video_id).first()
    if not db_video:
        return None

    for k, v in data.items():
        setattr(db_video, k, v)

    db.add(db_video)
    db.commit()
    db.refresh(db_video)

    message = f"Video updated: {db_video.title}"
    trigger_notification(db, message, {"video_id": db_video.id, "title": db_video.title})
    return db_video


def delete_video(db: Session, video_id: int):
    db_video = db.query(models.Video).filter(models.Video.id == video_id).first()
    if not db_video:
        return None

    title = db_video.title
    db.delete(db_video)
    db.commit()

    message = f"Video deleted: {title}"
    trigger_notification(db, message, {"video_title": title})
    return True


# ----------------------------------------
# NOTIFICATION HELPERS
# ----------------------------------------

def trigger_notification(db: Session, message: str, extra_data: dict = None):
    """Synchronous function that creates a notification and safely emits it."""
    notif = models.Notification(message=message, extra_data=extra_data)
    db.add(notif)
    db.commit()
    db.refresh(notif)

    # Emit socket notification safely across threads
    try:
        loop = asyncio.get_running_loop()
        # If inside an async loop
        loop.create_task(sockets.emit_notification(dict(
            id=notif.id,
            message=notif.message,
            extra_data=notif.extra_data,
            is_read=notif.is_read
        )))
    except RuntimeError:
        # No running event loop (sync context)
        asyncio.run(sockets.emit_notification(dict(
            id=notif.id,
            message=notif.message,
            extra_data=notif.extra_data,
            is_read=notif.is_read
        )))

    return notif


async def create_notification(db: Session, notif: models.Notification):
    """Used if you need to manually create & emit a notification asynchronously."""
    db.add(notif)
    db.commit()
    db.refresh(notif)

    await sockets.emit_notification(dict(
        id=notif.id,
        message=notif.message,
        extra_data=notif.extra_data,
        is_read=notif.is_read
    ))

    return notif
