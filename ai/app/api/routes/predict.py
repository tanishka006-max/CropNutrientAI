"""
CropNutrientAI – /api/v1/diagnose Route
"""

from __future__ import annotations

import json

from fastapi import APIRouter, File, Form, HTTPException, UploadFile, status  # type: ignore[reportMissingImports]

from app.core.config import get_settings
from app.core.logger import get_logger
from app.schemas.request_schema import DiagnosisMetadata
from app.schemas.response_schema import DiagnosisResponse
from app.services.heatmap_service import HeatmapService
from app.services.leaf_validator import LeafValidationError
from app.services.prediction_service import PredictionService
from app.utils.validation import ImageValidationError

settings = get_settings()
logger = get_logger(__name__)

router = APIRouter(prefix="/diagnose", tags=["Diagnosis"])

_prediction_service = PredictionService()
_heatmap_service    = HeatmapService()


@router.post(
    "",
    response_model=DiagnosisResponse,
    summary="Diagnose nutrient deficiency from a leaf image",
    status_code=status.HTTP_200_OK,
)
async def diagnose(
    image: UploadFile = File(..., description="Crop leaf image (JPEG or PNG, max 10 MB)."),
    metadata: str | None = Form(default=None),
) -> DiagnosisResponse:

    # ── Parse metadata ─────────────────────────────────────────────────────────
    meta = DiagnosisMetadata()
    if metadata:
        try:
            meta = DiagnosisMetadata(**json.loads(metadata))
        except (json.JSONDecodeError, ValueError) as exc:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Invalid metadata JSON: {exc}",
            ) from exc

    raw_bytes = await image.read()

    try:
        response = _prediction_service.diagnose(
            raw_image=raw_bytes,
            user_id="anonymous",
            crop_type=meta.crop_type,
            latitude=meta.latitude,
            longitude=meta.longitude,
            heatmap_url=None,
        )

        heatmap_url = _heatmap_service.generate_and_upload(
            raw_image=raw_bytes,
            predicted_class=response.deficiency_class,
            diagnosis_id=response.diagnosis_id,
        )
        response = response.model_copy(update={"heatmap_url": heatmap_url})

    # ✅ Leaf validation failed — clear user-facing error
    except LeafValidationError as exc:
        logger.warning("Leaf validation rejected image: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    except ImageValidationError as exc:
        logger.warning("Image format validation failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    except Exception as exc:
        logger.exception("Unexpected error during diagnosis: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An internal error occurred during inference. Please try again.",
        ) from exc

    return response