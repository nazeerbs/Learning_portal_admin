import socketio
import asyncio

sio = socketio.AsyncServer(async_mode='asgi', cors_allowed_origins='*')
sio_app = socketio.ASGIApp(sio)

@sio.event
async def connect(sid, environ):
    print('Socket connected:', sid)

@sio.event
async def disconnect(sid):
    print('Socket disconnected:', sid)

@sio.on('join_room')
async def join(sid, data):
    room = data.get('room')
    sio.enter_room(sid, room)
    await sio.emit('joined', {'room': room}, room=sid)

@sio.on('leave_room')
async def leave(sid, data):
    room = data.get('room')
    sio.leave_room(sid, room)
    await sio.emit('left', {'room': room}, room=sid)



async def emit_notification(payload: dict):
    """Emit notification to all connected clients."""
    try:
        # 'broadcast=True' is deprecated → use 'to=None' or omit it
        await sio.emit('notification', payload, to=None)
    except Exception as e:
        print('emit error', e)
