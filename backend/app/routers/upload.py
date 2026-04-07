import os
import shutil
from fastapi import APIRouter, UploadFile, File, HTTPException
from app.config import settings
from app.models.schemas import UploadResponse
from app.services.document_processor import load_and_chunk_pdf
from app.utils import calculate_file_hash
from app.services.vector_store import create_vector_store, load_vector_store

router = APIRouter(prefix="/api", tags=["upload"])


@router.post("/upload", response_model=UploadResponse)
async def upload_document(file: UploadFile = File(...)):
    """Upload a PDF document, process it into chunks, and create embeddings."""

    # Validate file type
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    # Validate file size (max 50MB)
    contents = await file.read()
    if len(contents) > 50 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File size exceeds 50MB limit.")

    # Save file to disk
    file_path = os.path.join(settings.UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as f:
        f.write(contents)

    try:
        # Step 0: Calculate file hash to check cache
        file_hash = calculate_file_hash(file_path)
        
        # Fast path: Check if we already processed this EXACT document
        existing_store = load_vector_store(file_hash=file_hash)
        if existing_store is not None:
            return UploadResponse(
                filename=file.filename,
                pages=0, # Will be ignored by UI or say cached
                chunks=0,
                status="ready",
                message=f"Cache hit! Instantly loaded precomputed vectors for {file.filename}.",
            )

        # Step 1: Load and chunk the PDF
        chunks, total_pages = load_and_chunk_pdf(file_path)

        if not chunks:
            raise HTTPException(status_code=400, detail="Could not extract text from the PDF.")

        # Step 2: Create vector store with embeddings (writes to disk against hash)
        create_vector_store(chunks, file_hash=file_hash)

        return UploadResponse(
            filename=file.filename,
            pages=total_pages,
            chunks=len(chunks),
            status="ready",
            message=f"Successfully processed {file.filename}: {total_pages} pages, {len(chunks)} chunks created.",
        )

    except HTTPException:
        raise
    except Exception as e:
        # Cleanup uploaded file on error
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"Error processing document: {str(e)}")
