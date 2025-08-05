from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx

from services.ocr import extract_text
from services.ai_extraction import extract_document_data

app = FastAPI(
    title="IntakeFlow AI — Document Processing API",
    description="AI-powered document extraction and summarization service",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ExtractionRequest(BaseModel):
    fileUrl: str
    mimeType: str
    fileName: str


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "intakeflow-ai-api"}


@app.post("/api/extract")
async def extract_document(request: ExtractionRequest):
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(request.fileUrl)
            if response.status_code != 200:
                raise HTTPException(status_code=400, detail="Failed to download file")
            file_bytes = response.content

        text = extract_text(file_bytes, request.mimeType)
        result = extract_document_data(text)

        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/extract/upload")
async def extract_uploaded_document(file: UploadFile = File(...)):
    try:
        file_bytes = await file.read()
        text = extract_text(file_bytes, file.content_type or "application/pdf")
        result = extract_document_data(text)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
