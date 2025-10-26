import os
from datetime import datetime
import whisper
from app.Base import Lesson,LessonSubtitle
from app.basemodels import SubtitleSchema
from app.database import SessionLocal
from app.utils.libretranslate_client import translate_text

EXTENSION_MAP = {
    "mp4": "video",
    "mov": "video",
    "avi": "video",
    "mkv": "video",
    "pdf": "document",
    "doc": "document",
    "docx": "document",
    "txt": "text",
    "png": "image",
    "jpg": "image",
    "jpeg": "image",
    "gif": "image"
}
def segments_to_vtt(segments: list) -> str:
    vtt = "WEBVTT\n\n"
    for seg in segments:
        start_h = int(seg['start'] // 3600)
        start_m = int((seg['start'] % 3600) // 60)
        start_s = int(seg['start'] % 60)
        end_h = int(seg['end'] // 3600)
        end_m = int((seg['end'] % 3600) // 60)
        end_s = int(seg['end'] % 60)

        start_ms = int((seg['start'] % 1) * 1000)
        end_ms = int((seg['end'] % 1) * 1000)

        vtt += f"{start_h:02}:{start_m:02}:{start_s:02}.{start_ms:03} --> {end_h:02}:{end_m:02}:{end_s:02}.{end_ms:03}\n"
        vtt += seg['text'].strip() + "\n\n"
    return vtt

def generate_subtitles_background(lesson_id: int, file_path: str, languages: str):
    from database import SessionLocal
    import whisper
    from datetime import datetime

    db = SessionLocal()
    try:
        lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
        if not lesson:
            print(f"Lesson {lesson_id} not found for subtitle generation.")
            return
        print(f"🎬 Generating subtitles for lesson {lesson.id} ...")
        model = whisper.load_model("base")
        result = model.transcribe(file_path, language="en")
        segments = result.get("segments", [])

        target_languages = [lang.strip() for lang in languages.split(",")]

        for lang in target_languages:
            if lang == "en":
                vtt_text = segments_to_vtt(segments)
            else:
                translated_segments = []
                for seg in segments:
                    translated_text = translate_text(seg['text'], target_lang=lang)
                    translated_segments.append({
                        "start": seg['start'],
                        "end": seg['end'],
                        "text": translated_text
                    })
                vtt_text = segments_to_vtt(translated_segments)

            lesson_subtitle = LessonSubtitle(
                lesson_id=lesson.id,
                subtitle_text=vtt_text,
                language=lang,
                created_at=datetime.utcnow()
            )
            db.add(lesson_subtitle)
        db.commit()
        print(f"Subtitles generated for lesson {lesson.id} in {languages}")

    except Exception as e:
        print(f"Subtitle generation failed for lesson {lesson_id}: {e}")
    finally:
        db.close()

# def generate_subtitles_background(lesson_id: int, file_path: str, languages: str):
#     """
#     Generate subtitles for a lesson in multiple languages and save them to the DB.
#     If LibreTranslate is not running, skip translation entirely.
#     """
#     db = SessionLocal()
#     try:
#         lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
#         if not lesson:
#             print(f"❌ Lesson {lesson_id} not found.")
#             return

#         print(f"🎬 Generating subtitles for lesson {lesson.id} ...")
#         model = whisper.load_model("base")
#         result = model.transcribe(file_path, language="en")
#         segments = result.get("segments", [])

#         target_languages = [lang.strip() for lang in languages.split(",")]

#         # Always save English subtitles
#         english_vtt = segments_to_vtt(segments)
#         english_sub = LessonSubtitle(
#             lesson_id=lesson.id,
#             subtitle_text=english_vtt,
#             language="en",
#             status="generated",
#             created_at=datetime.utcnow()
#         )
#         db.add(english_sub)
#         db.commit()
#         print("✅ English subtitles saved.")

#         # Check if LibreTranslate is running
#         libre_ok = is_libretranslate_running()

#         if libre_ok:
#             # Only translate if LibreTranslate is available
#             for lang in target_languages:
#                 if lang.lower() == "en":
#                     continue
#                 try:
#                     translated_segments = []
#                     for seg in segments:
#                         translated_text = translate_text(seg['text'], target_lang=lang)
#                         translated_segments.append({
#                             "start": seg['start'],
#                             "end": seg['end'],
#                             "text": translated_text
#                         })
#                     translated_vtt = segments_to_vtt(translated_segments)
#                     subtitle = LessonSubtitle(
#                         lesson_id=lesson.id,
#                         subtitle_text=translated_vtt,
#                         language=lang,
#                         status="generated",
#                         created_at=datetime.utcnow()
#                     )
#                     db.add(subtitle)
#                     db.commit()
#                     print(f"✅ {lang.upper()} subtitles saved.")

#                 except Exception as e:
#                     print(f"⚠️ Failed to generate {lang} subtitles: {e}")
#         else:
#             print("⚠️ LibreTranslate not running. Skipping translation.")

#         print(f"🎉 Subtitle generation completed for lesson {lesson.id}")

#     except Exception as e:
#         print(f"❌ Subtitle generation failed for lesson {lesson_id}: {e}")
#     finally:
#         db.close()