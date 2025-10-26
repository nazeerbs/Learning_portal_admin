from fastapi import APIRouter
import os
router = APIRouter()

@router.get('/room')
def get_room(room_name: str = 'genai99_room'):
    base = os.getenv('JITSI_BASE_URL', 'https://meet.jit.si')
    return {'room_url': f"{base}/{room_name}"}
