from langchain_community.document_loaders import PyMuPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document
from app.config import settings


def load_and_chunk_pdf(file_path: str) -> tuple[list[Document], int]:
    """
    Load a PDF file and split it into chunks.

    Returns:
        Tuple of (list of Document chunks, total page count)
    """
    # Load PDF pages using PyMuPDF (much faster than PyPDF)
    loader = PyMuPDFLoader(file_path)
    pages = loader.load()
    total_pages = len(pages)

    # Split into chunks
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.CHUNK_SIZE,
        chunk_overlap=settings.CHUNK_OVERLAP,
        length_function=len,
        separators=["\n\n", "\n", ". ", " ", ""],
    )

    chunks = text_splitter.split_documents(pages)

    # Enrich metadata
    for i, chunk in enumerate(chunks):
        chunk.metadata["chunk_id"] = i
        chunk.metadata["source_file"] = file_path.split("\\")[-1].split("/")[-1]

    return chunks, total_pages
