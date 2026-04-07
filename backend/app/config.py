import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    """Application settings loaded from environment variables."""

    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    PRIMARY_MODEL: str = os.getenv("PRIMARY_MODEL", "groq")
    FALLBACK_MODEL: str = os.getenv("FALLBACK_MODEL", "gemini")
    CHUNK_SIZE: int = int(os.getenv("CHUNK_SIZE", "1000"))
    CHUNK_OVERLAP: int = int(os.getenv("CHUNK_OVERLAP", "200"))
    UPLOAD_DIR: str = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
    VECTOR_STORE_DIR: str = os.path.join(os.path.dirname(os.path.dirname(__file__)), "vector_store")

    # Runtime-mutable active model
    ACTIVE_MODEL: str = PRIMARY_MODEL

    AVAILABLE_MODELS: dict = {
        "gemini": {
            "name": "Google Gemini",
            "model_name": "gemini-2.0-flash",
            "description": "Google's Gemini 2.0 Flash model",
        },
        "groq": {
            "name": "Groq (LLaMA)",
            "model_name": "llama-3.3-70b-versatile",
            "description": "Groq-hosted LLaMA 3.3 70B model",
        },
    }


settings = Settings()

# Ensure required directories exist
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.VECTOR_STORE_DIR, exist_ok=True)
