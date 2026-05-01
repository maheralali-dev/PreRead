import re
import fitz
import spacy
from nltk.corpus import wordnet

try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    nlp = None


def extract_text_from_pdf(file_path):
    text = ""
    with fitz.open(file_path) as doc:
        for page in doc:
            text += page.get_text()
    return text


def extract_text_from_docx(file_path):
    import docx

    doc = docx.Document(file_path)
    return "\n".join([p.text for p in doc.paragraphs])


def clean_text(text):
    text = re.sub(r"[^a-zA-Z\s]", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip().lower()


def remove_stopwords(tokens):
    if nlp:
        doc = nlp(" ".join(tokens))
        return [token.text for token in doc if not token.is_stop and token.is_alpha]
    return tokens


def lemmatize(tokens):
    if nlp:
        doc = nlp(" ".join(tokens))
        return [token.lemma_ for token in doc if token.is_alpha]
    return tokens


def process_text(file_path, file_ext):
    if file_ext == "pdf":
        raw_text = extract_text_from_pdf(file_path)
    elif file_ext == "docx":
        raw_text = extract_text_from_docx(file_path)
    else:
        raise ValueError("Unsupported file format")

    cleaned = clean_text(raw_text)
    tokens = cleaned.split()
    tokens = remove_stopwords(tokens)
    tokens = lemmatize(tokens)
    tokens = list(set(tokens))
    tokens = [t for t in tokens if len(t) > 2]
    tokens.sort()
    return tokens
