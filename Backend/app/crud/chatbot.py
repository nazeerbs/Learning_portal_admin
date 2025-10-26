import requests
from fastapi import HTTPException, status

# Import the unified settings object
from app.config import settings

# Define constants from the original file
GEMINI_MODEL = "gemini-1.5-flash" # Corrected model name
GEMINI_API_URL = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent"

def get_gemini_response(user_message: str) -> str:
    """
    Sends a message to the Google Gemini API and returns the text response.
    Raises HTTPException on failure.
    """
    if not settings.GEMINI_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Gemini API key is not configured on the server."
        )

    try:
        payload = {
            "contents": [{"parts": [{"text": user_message}]}]
        }
        
        # Use 'requests' library to make the API call
        response = requests.post(
            f"{GEMINI_API_URL}?key={settings.GEMINI_API_KEY}",
            json=payload
        )

        # Check for a successful response
        response.raise_for_status()  # This will raise an exception for 4xx or 5xx status codes

        ai_response = response.json()
        
        # Safely access the response content
        message = ai_response.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "Sorry, I could not generate a response.")
        
        return message

    except requests.exceptions.RequestException as e:
        print(f"ERROR calling Gemini API: {e}")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Failed to communicate with the Gemini API: {e}"
        )
    except (KeyError, IndexError) as e:
        print(f"ERROR parsing Gemini response: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Invalid response format received from the Gemini API."
        )
