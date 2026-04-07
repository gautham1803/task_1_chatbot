from fastapi import APIRouter, HTTPException
from app.models.schemas import ModelInfo, ModelSwitch
from app.services.llm_manager import get_active_model, switch_model
from app.config import settings

router = APIRouter(prefix="/api", tags=["model"])


@router.get("/model", response_model=ModelInfo)
async def get_model_info():
    """Get the currently active model and available models."""
    active = get_active_model()
    available = [
        {
            "key": key,
            "name": info["name"],
            "model_name": info["model_name"],
            "description": info["description"],
            "is_active": key == active,
        }
        for key, info in settings.AVAILABLE_MODELS.items()
    ]

    return ModelInfo(
        active_model=active,
        active_model_name=settings.AVAILABLE_MODELS[active]["name"],
        available_models=available,
    )


@router.put("/model", response_model=ModelInfo)
async def switch_active_model(request: ModelSwitch):
    """Switch the active LLM model."""
    try:
        new_model = switch_model(request.model)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    available = [
        {
            "key": key,
            "name": info["name"],
            "model_name": info["model_name"],
            "description": info["description"],
            "is_active": key == new_model,
        }
        for key, info in settings.AVAILABLE_MODELS.items()
    ]

    return ModelInfo(
        active_model=new_model,
        active_model_name=settings.AVAILABLE_MODELS[new_model]["name"],
        available_models=available,
    )
