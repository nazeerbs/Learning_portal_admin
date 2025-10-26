import requests
import os


API_URL= os.getenv("API_URL")


def translate_text(text: str, target_lang: str):
    if not text:
        return ""
    try:
        response = requests.post(API_URL, data={
            "q": text,
            "source": "en",
            "target": target_lang,
            "format": "text"
        })
        response.raise_for_status()
        return response.json().get("translatedText", "")
    except Exception as e:
        print(f"Translation failed for '{target_lang}': {e}")
        return ""