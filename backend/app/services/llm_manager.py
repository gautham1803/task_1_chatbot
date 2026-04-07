from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq
from app.config import settings

# Module-level LLM instances cache
_llm_instances: dict = {}
_active_model: str = settings.PRIMARY_MODEL


def _create_gemini_llm():
    """Create a Gemini LLM instance."""
    return ChatGoogleGenerativeAI(
        model=settings.AVAILABLE_MODELS["gemini"]["model_name"],
        google_api_key=settings.GEMINI_API_KEY,
        temperature=0.3,
        convert_system_message_to_human=True,
    )


def _create_groq_llm():
    """Create a Groq LLM instance."""
    return ChatGroq(
        model=settings.AVAILABLE_MODELS["groq"]["model_name"],
        groq_api_key=settings.GROQ_API_KEY,
        temperature=0.3,
    )


def get_llm(model_key: str | None = None):
    """
    Get an LLM instance by key. Uses cached instance if available.
    If no key provided, uses the active model.
    """
    global _llm_instances

    key = model_key or _active_model

    if key not in _llm_instances:
        if key == "gemini":
            _llm_instances[key] = _create_gemini_llm()
        elif key == "groq":
            _llm_instances[key] = _create_groq_llm()
        else:
            raise ValueError(f"Unknown model: {key}")

    return _llm_instances[key]


def get_active_model() -> str:
    """Get the currently active model key."""
    return _active_model


def switch_model(model_key: str) -> str:
    """Switch the active model. Returns the new active model key."""
    global _active_model

    if model_key not in settings.AVAILABLE_MODELS:
        raise ValueError(f"Unknown model: {model_key}. Available: {list(settings.AVAILABLE_MODELS.keys())}")

    _active_model = model_key
    # Pre-initialize the instance
    get_llm(model_key)
    return _active_model


def get_fallback_model() -> str:
    """Get the fallback model key (the one that isn't currently active)."""
    if _active_model == "gemini":
        return "groq"
    return "gemini"


def is_quota_error(exception: Exception) -> bool:
    """Check if an exception is a quota/rate-limit error."""
    error_str = str(exception).lower()
    quota_indicators = [
        "429",
        "quota",
        "rate limit",
        "rate_limit",
        "resource exhausted",
        "resourceexhausted",
        "too many requests",
        "tokens per min",
        "token limit",
        "request limit",
    ]
    return any(indicator in error_str for indicator in quota_indicators)
