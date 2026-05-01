from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import db
from models import PersonalDictionary

dictionary_bp = Blueprint('dictionary', __name__, url_prefix='/api/dictionary')


@dictionary_bp.route('/', methods=['GET'])
@jwt_required()
def get_dictionary():
    user_id = int(get_jwt_identity())
    entries = PersonalDictionary.query.filter_by(user_id=user_id).all()
    return jsonify([e.to_dict() for e in entries]), 200


@dictionary_bp.route('/', methods=['POST'])
@jwt_required()
def add_word():
    user_id = int(get_jwt_identity())
    data = request.get_json()
    word = data.get('word', '').strip().lower()

    if not word:
        return jsonify({'error': 'Word is required'}), 400

    existing = PersonalDictionary.query.filter_by(user_id=user_id, word=word).first()
    if existing:
        return jsonify({'error': 'Word already in dictionary'}), 409

    entry = PersonalDictionary(user_id=user_id, word=word)
    db.session.add(entry)
    db.session.commit()
    return jsonify(entry.to_dict()), 201


@dictionary_bp.route('/<int:entry_id>', methods=['PATCH'])
@jwt_required()
def update_word_status(entry_id):
    user_id = int(get_jwt_identity())
    entry = PersonalDictionary.query.filter_by(
        id=entry_id, user_id=user_id
    ).first_or_404()

    data = request.get_json()
    status = data.get('status')
    if status in ('new', 'learning', 'known'):
        entry.status = status
        db.session.commit()

    return jsonify(entry.to_dict()), 200
