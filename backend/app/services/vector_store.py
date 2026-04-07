import os
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_core.documents import Document
from app.config import settings

# Module-level vector store instance
_vector_store: FAISS | None = None

def get_embeddings():
    """Get the embeddings model instance (using local CPU embeddings)."""
    # Maximize CPU parallelism
    return HuggingFaceEmbeddings(
        model_name="all-MiniLM-L6-v2",
        model_kwargs={'device': 'cpu'},
        encode_kwargs={'normalize_embeddings': False, 'batch_size': 128} 
    )


def create_vector_store(chunks: list[Document], file_hash: str = "default") -> FAISS:
    """Create a FAISS vector store from document chunks and persist it against its hash."""
    global _vector_store

    embeddings = get_embeddings()
    _vector_store = FAISS.from_documents(chunks, embeddings)

    # Persist to disk using the specific file hash
    save_path = os.path.join(settings.VECTOR_STORE_DIR, f"faiss_index_{file_hash}")
    _vector_store.save_local(save_path)

    return _vector_store


def load_vector_store(file_hash: str = "default") -> FAISS | None:
    """Load an existing FAISS vector store from disk."""
    global _vector_store

    save_path = os.path.join(settings.VECTOR_STORE_DIR, f"faiss_index_{file_hash}")
    index_path = os.path.join(save_path, "index.faiss")
    
    if not os.path.exists(index_path):
        return None

    embeddings = get_embeddings()
    _vector_store = FAISS.load_local(
        save_path,
        embeddings,
        allow_dangerous_deserialization=True,
    )
    return _vector_store


def get_vector_store() -> FAISS | None:
    """Get the current vector store instance, loading from disk if needed."""
    global _vector_store
    if _vector_store is None:
        return load_vector_store()
    return _vector_store


def similarity_search(query: str, k: int = 4) -> list[Document]:
    """Search for similar documents in the vector store."""
    store = get_vector_store()
    if store is None:
        return []
    return store.similarity_search(query, k=k)
