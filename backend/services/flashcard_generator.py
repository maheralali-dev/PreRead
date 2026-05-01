from datetime import datetime
from database import db
from models import Word, Flashcard, PersonalDictionary
import requests


def get_translation(word):
    try:
        url = f"https://api.mymemory.translated.net/get?q={word}&langpair=en|ar"
        response = requests.get(url, timeout=5)
        data = response.json()
        return data["responseData"]["translatedText"]
    except:
        return ""


def get_or_create_word(word_text, cefr_level):
    word = Word.query.filter_by(text=word_text).first()
    if not word:
        word = Word(
            text=word_text,
            length=len(word_text),
            cefr_level=cefr_level,
            translation="",
        )
        db.session.add(word)
        db.session.flush()
    return word


def get_known_words(user_id):
    entries = PersonalDictionary.query.filter_by(user_id=user_id, status="known").all()
    return {e.word for e in entries}


def generate_flashcards(user_id, book_id, words_with_levels):
    known_words = get_known_words(user_id)
    new_flashcards = []

    for item in words_with_levels:
        word_text = item["word"]
        cefr_level = item["cefr_level"]

        if word_text in known_words:
            continue

        word = get_or_create_word(word_text, cefr_level)

        existing = Flashcard.query.filter_by(
            user_id=user_id, word_id=word.id, book_id=book_id
        ).first()

        if not existing:
            flashcard = Flashcard(
                word_id=word.id,
                user_id=user_id,
                book_id=book_id,
                status="new",
                review_date=datetime.utcnow(),
            )
            db.session.add(flashcard)

            # أضف الكلمة للقاموس الشخصي بـ status new
            dict_existing = PersonalDictionary.query.filter_by(
                user_id=user_id, word=word_text
            ).first()
            if not dict_existing:
                dict_entry = PersonalDictionary(
                    user_id=user_id, word=word_text, status="new"
                )
                db.session.add(dict_entry)

            new_flashcards.append(
                {
                    "word": word_text,
                    "cefr_level": cefr_level,
                    "translation": "",
                }
            )

    db.session.commit()
    return new_flashcards


def update_flashcard_status(flashcard_id, user_id, rating):
    """
    rating:
      'again'    → 1 day
      'hard'     → 3 days
      'good'     → 7 days
      'easy'     → 14 days
      'mastered' → known forever
    """
    from datetime import timedelta

    fc = Flashcard.query.filter_by(id=flashcard_id, user_id=user_id).first()
    if not fc:
        return False

    fc.review_date = datetime.utcnow()

    if rating == "mastered":
        fc.status = "mastered"
        fc.next_review = None
        existing = PersonalDictionary.query.filter_by(
            user_id=user_id, word=fc.word.text
        ).first()
        if existing:
            existing.status = "known"
        else:
            db.session.add(
                PersonalDictionary(user_id=user_id, word=fc.word.text, status="known")
            )

    else:
        intervals = {
            "again": 1,
            "hard": 3,
            "good": 7,
            "easy": 14,
        }
        days = intervals.get(rating, 1)
        fc.interval = days
        fc.next_review = datetime.utcnow() + timedelta(days=days)
        fc.status = "learning"

        existing = PersonalDictionary.query.filter_by(
            user_id=user_id, word=fc.word.text
        ).first()
        if existing:
            existing.status = "learning"
        else:
            db.session.add(
                PersonalDictionary(
                    user_id=user_id, word=fc.word.text, status="learning"
                )
            )

    db.session.commit()
    return True
