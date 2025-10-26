from fastapi import APIRouter, Request, HTTPException
 
from app.crud import chatbot as chatbot_crud

router = APIRouter(prefix="/chat", tags=["Chatbot"])


@router.post("/")
async def handle_chat(request: Request):
    """
    Receives a user's message and returns a reply from the Gemini AI model.
    """
    try:
        data = await request.json()
        user_message = data.get("message")

        if not user_message:
            raise HTTPException(status_code=400, detail="Message cannot be empty.")

        # Delegate the logic to the service/CRUD function
        reply_message = chatbot_crud.get_gemini_response(user_message)

        return {"reply": reply_message}
    
    except Exception as e:
        # This will catch errors from get_gemini_response and other unexpected issues
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(status_code=500, detail=f"An internal error occurred: {e}")