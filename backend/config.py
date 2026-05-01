import os


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "preread-secret-key")
    SQLALCHEMY_DATABASE_URI = "sqlite:///preread.db"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "jwt-secret-key")
    UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), "uploads")
    MAX_CONTENT_LENGTH = 50 * 1024 * 1024  # 50MB
    ALLOWED_EXTENSIONS = {"pdf", "docx"}
