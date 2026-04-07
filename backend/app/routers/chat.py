from fastapi import APIRouter
from app.models.schemas import ChatRequest, ChatResponse, SourceInfo
from app.services.rag_pipeline import query_rag

router = APIRouter(prefix="/api", tags=["chat"])


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Send a question and get an answer based on the uploaded document."""

    if not request.question.strip():
        return ChatResponse(
            answer="Please enter a valid question.",
            sources=[],
            model_used="",
            quota_exceeded=False,
        )

    result = query_rag(request.question)

    sources = [
        SourceInfo(page=s["page"], content=s["content"])
        for s in result["sources"]
    ]

    return ChatResponse(
        answer=result["answer"],
        sources=sources,
        model_used=result["model_used"],
        quota_exceeded=result["quota_exceeded"],
        error_message=result["error_message"],
    )
