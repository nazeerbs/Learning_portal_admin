from utils.libretranslate_client import translate_text


def translate_segments(segments: list, target_lang: str) -> list:
    """Translate each subtitle segment to a target language."""
    translated_segments = []
    for seg in segments:
        translated_text = translate_text(seg["text"], target_lang=target_lang)
        translated_segments.append({
            "start": seg["start"],
            "end": seg["end"],
            "text": translated_text
        })
    return translated_segments
