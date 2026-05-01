import os
from flask import send_file, Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity, decode_token
from werkzeug.utils import secure_filename
from database import db
from models import Book, User, PersonalDictionary
from services.text_processor import process_text
from services.cefr_service import filter_by_user_level
from services.flashcard_generator import generate_flashcards

books_bp = Blueprint("books", __name__, url_prefix="/api/books")


def allowed_file(filename):
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower()
        in current_app.config["ALLOWED_EXTENSIONS"]
    )


@books_bp.route("/upload", methods=["POST"])
@jwt_required()
def upload_book():
    user_id = int(get_jwt_identity())
    user = User.query.get_or_404(user_id)

    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400

    file = request.files["file"]
    if not file.filename or not allowed_file(file.filename):
        return jsonify({"error": "Unsupported file format. Use PDF or DOCX"}), 400

    filename = secure_filename(file.filename)
    file_ext = filename.rsplit(".", 1)[1].lower()

    upload_folder = current_app.config["UPLOAD_FOLDER"]
    os.makedirs(upload_folder, exist_ok=True)
    save_path = os.path.join(upload_folder, filename)
    file.save(save_path)

    title = request.form.get("title", filename)
    book = Book(user_id=user_id, title=title, file_path=save_path)
    db.session.add(book)
    db.session.commit()

    try:
        words = process_text(save_path, file_ext)
    except Exception as e:
        return jsonify({"error": f"Text extraction failed: {str(e)}"}), 500

    if not words:
        return jsonify({"message": "No new words found", "book": book.to_dict()}), 200

    known_words = {
        e.word for e in PersonalDictionary.query.filter_by(user_id=user_id).all()
    }

    words_with_levels = filter_by_user_level(words, user.english_level)
    words_with_levels = [w for w in words_with_levels if w["word"] not in known_words]

    if not words_with_levels:
        return jsonify({"message": "No new words found", "book": book.to_dict()}), 200

    flashcards = generate_flashcards(user_id, book.id, words_with_levels)

    return (
        jsonify(
            {
                "message": "Book uploaded successfully",
                "book": book.to_dict(),
                "flashcards_generated": len(flashcards),
            }
        ),
        201,
    )


@books_bp.route("/", methods=["GET"])
@jwt_required()
def get_books():
    user_id = int(get_jwt_identity())
    books = Book.query.filter_by(user_id=user_id).all()
    return jsonify([b.to_dict() for b in books]), 200


@books_bp.route("/<int:book_id>/file", methods=["GET"])
def get_book_file(book_id):
    token = request.args.get("token")
    if not token:
        return jsonify({"error": "Missing token"}), 401
    try:
        decoded = decode_token(token)
        user_id = int(decoded["sub"])
    except:
        return jsonify({"error": "Invalid token"}), 401
    book = Book.query.filter_by(id=book_id, user_id=user_id).first_or_404()
    return send_file(book.file_path, as_attachment=False)


@books_bp.route("/<int:book_id>/text", methods=["GET"])
@jwt_required()
def get_book_text(book_id):
    user_id = int(get_jwt_identity())
    book = Book.query.filter_by(id=book_id, user_id=user_id).first_or_404()
    file_ext = book.file_path.rsplit(".", 1)[1].lower()
    try:
        from services.text_processor import (
            extract_text_from_pdf,
            extract_text_from_docx,
        )

        if file_ext == "pdf":
            text = extract_text_from_pdf(book.file_path)
        else:
            text = extract_text_from_docx(book.file_path)
        return jsonify({"book": book.to_dict(), "text": text}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@books_bp.route("/<int:book_id>/quotes", methods=["POST"])
@jwt_required()
def save_quote(book_id):
    user_id = int(get_jwt_identity())
    Book.query.filter_by(id=book_id, user_id=user_id).first_or_404()
    data = request.get_json()
    from models import Quote

    quote = Quote(
        book_id=book_id,
        user_id=user_id,
        text=data.get("text", ""),
        location=data.get("location", ""),
    )
    db.session.add(quote)
    db.session.commit()
    return jsonify(quote.to_dict()), 201


@books_bp.route("/quotes", methods=["GET"])
@jwt_required()
def get_all_quotes():
    user_id = int(get_jwt_identity())
    book_id = request.args.get("book_id")
    from models import Quote

    query = Quote.query.filter_by(user_id=user_id)
    if book_id:
        query = query.filter_by(book_id=int(book_id))
    quotes = query.all()
    result = []
    for q in quotes:
        d = q.to_dict()
        d["book_title"] = q.book.title
        result.append(d)
    return jsonify(result), 200


@books_bp.route("/quotes/<int:quote_id>", methods=["DELETE"])
@jwt_required()
def delete_quote(quote_id):
    user_id = int(get_jwt_identity())
    from models import Quote

    quote = Quote.query.filter_by(id=quote_id, user_id=user_id).first_or_404()
    db.session.delete(quote)
    db.session.commit()
    return jsonify({"message": "Deleted"}), 200


