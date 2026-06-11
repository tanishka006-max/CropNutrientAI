"""
CropNutrientAI – Request Schemas
Pydantic models for all incoming API payloads.
"""

from pydantic import BaseModel, Field, field_validator
from app.core.constants import CropType


class DiagnosisMetadata(BaseModel):
    """
    Optional metadata that the client may attach to an upload (SW-001).
    Providing crop_type improves report specificity; location is stored
    aggregated to district level only (DC-005).
    """

    crop_type: CropType | None = Field(
        default=None,
        description="Crop species being diagnosed.  Defaults to model inference if omitted.",
        examples=["rice"],
    )
    latitude: float | None = Field(
        default=None,
        ge=-90.0,
        le=90.0,
        description="GPS latitude of the field (aggregated before storage).",
    )
    longitude: float | None = Field(
        default=None,
        ge=-180.0,
        le=180.0,
        description="GPS longitude of the field (aggregated before storage).",
    )
    notes: str | None = Field(
        default=None,
        max_length=500,
        description="Free-text notes from the farmer or agronomist.",
    )

    @field_validator("notes")
    @classmethod
    def sanitise_notes(cls, v: str | None) -> str | None:
        """Strip leading/trailing whitespace; reject if it contains script tags."""
        if v is None:
            return v
        v = v.strip()
        if "<script" in v.lower():
            raise ValueError("Notes field contains disallowed content.")
        return v