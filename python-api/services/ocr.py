import io
from PIL import Image
import pytesseract
from PyPDF2 import PdfReader


def extract_text_from_image(image_bytes: bytes) -> str:
    image = Image.open(io.BytesIO(image_bytes))
    text = pytesseract.image_to_string(image)
    return text.strip()


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    reader = PdfReader(io.BytesIO(pdf_bytes))
    text_parts = []
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text_parts.append(page_text)

    full_text = "\n".join(text_parts)

    if len(full_text.strip()) < 50 and len(reader.pages) > 0:
        # PDF might be scanned images — try OCR on first page
        pass

    return full_text.strip()


def extract_text(file_bytes: bytes, mime_type: str) -> str:
    if mime_type == "application/pdf":
        return extract_text_from_pdf(file_bytes)
    elif mime_type.startswith("image/"):
        return extract_text_from_image(file_bytes)
    return ""
