from pydantic import BaseModel
from typing import Optional


class ChatRequest(BaseModel):
    """Request body for the chat endpoint."""
    question: str


class SourceInfo(BaseModel):
    """Source document reference."""
    page: int
    content: str


class ChatResponse(BaseModel):
    """Response body for the chat endpoint."""
    answer: str
    sources: list[SourceInfo] = []
    model_used: str
    quota_exceeded: bool = False
    error_message: Optional[str] = None


class UploadResponse(BaseModel):
    """Response body for the upload endpoint."""
    filename: str
    pages: int
    chunks: int
    status: str
    message: str


class ModelInfo(BaseModel):
    """Current model information."""
    active_model: str
    active_model_name: str
    available_models: list[dict]


class ModelSwitch(BaseModel):
    """Request body to switch the active model."""
    model: str
