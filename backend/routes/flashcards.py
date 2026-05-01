from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from database import db
from models import Flashcard
from services.flashcard_generator import update_flashcard_status, get_translation

flashcards_bp = Blueprint("flashcards", __name__, url_prefix="/api/flashcards")


@flashcards_bp.route("/", methods=["GET"])
@jwt_required()
def get_flashcards():
    user_id = int(get_jwt_identity())
    book_id = request.args.get("book_id")

    query = Flashcard.query.filter(
        Flashcard.user_id == user_id,
        Flashcard.status != "mastered",
    )

    if book_id:
        query = query.filter_by(book_id=int(book_id))

    # فقط الكلمات اللي حان وقت مراجعتها
    now = datetime.utcnow()
    query = query.filter(
        (Flashcard.next_review == None) | (Flashcard.next_review <= now)
    )

    return jsonify([fc.to_dict() for fc in query.all()]), 200


@flashcards_bp.route("/<int:fc_id>/translate", methods=["GET"])
@jwt_required()
def translate_word(fc_id):
    user_id = int(get_jwt_identity())
    fc = Flashcard.query.filter_by(id=fc_id, user_id=user_id).first_or_404()

    if fc.word.translation:
        return jsonify({"translation": fc.word.translation}), 200

    translation = get_translation(fc.word.text)
    fc.word.translation = translation
    db.session.commit()

    return jsonify({"translation": translation}), 200


@flashcards_bp.route("/<int:fc_id>/status", methods=["PATCH"])
@jwt_required()
def update_status(fc_id):
    user_id = int(get_jwt_identity())
    data = request.get_json()
    rating = data.get("rating")

    if rating not in ("again", "hard", "good", "easy", "mastered"):
        return jsonify({"error": "Invalid rating"}), 400

    success = update_flashcard_status(fc_id, user_id, rating)
    if not success:
        return jsonify({"error": "Flashcard not found"}), 404

    return jsonify({"message": "Updated"}), 200
