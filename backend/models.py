from database import db
from datetime import datetime


class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    english_level = db.Column(db.String(10), default=None)
    books = db.relationship("Book", backref="user", lazy=True)
    dictionary = db.relationship("PersonalDictionary", backref="user", lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "english_level": self.english_level,
        }


class Book(db.Model):
    __tablename__ = "books"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(500), nullable=False)
    upload_date = db.Column(db.DateTime, default=datetime.utcnow)

    quotes = db.relationship("Quote", backref="book", lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "upload_date": self.upload_date.isoformat(),
        }


class Word(db.Model):
    __tablename__ = "words"
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.String(100), unique=True, nullable=False)
    length = db.Column(db.Integer)
    cefr_level = db.Column(db.String(5))
    translation = db.Column(db.String(200), default="")

    flashcards = db.relationship("Flashcard", backref="word", lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "text": self.text,
            "translation": self.translation,
            "cefr_level": self.cefr_level,
        }


class PersonalDictionary(db.Model):
    __tablename__ = "personal_dictionary"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    word = db.Column(db.String(100), nullable=False)
    status = db.Column(db.String(20), default="new")
    added_date = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "word": self.word,
            "status": self.status,
            "added_date": self.added_date.isoformat(),
        }


class Flashcard(db.Model):
    __tablename__ = "flashcards"
    id = db.Column(db.Integer, primary_key=True)
    word_id = db.Column(db.Integer, db.ForeignKey("words.id"), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    book_id = db.Column(db.Integer, db.ForeignKey("books.id"), nullable=False)
    status = db.Column(db.String(20), default="new")
    review_date = db.Column(db.DateTime, default=datetime.utcnow)
    next_review = db.Column(db.DateTime, default=datetime.utcnow)
    interval = db.Column(db.Integer, default=1)
    ease_factor = db.Column(db.Float, default=2.5)

    def to_dict(self):
        return {
            "id": self.id,
            "word": self.word.text,
            "cefr_level": self.word.cefr_level,
            "status": self.status,
            "book_id": self.book_id,
            "translation": self.word.translation,
            "next_review": self.next_review.isoformat() if self.next_review else None,
            "interval": self.interval,
        }


class Quote(db.Model):
    __tablename__ = "quotes"
    id = db.Column(db.Integer, primary_key=True)
    book_id = db.Column(db.Integer, db.ForeignKey("books.id"), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    text = db.Column(db.Text, nullable=False)
    location = db.Column(db.String(100))

    def to_dict(self):
        return {"id": self.id, "text": self.text, "location": self.location}
