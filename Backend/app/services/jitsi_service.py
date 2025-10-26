
import os
def create_room_url(room_name: str):
    base = os.getenv('JITSI_BASE_URL', 'https://meet.jit.si')
    return f"{base}/{room_name}"
