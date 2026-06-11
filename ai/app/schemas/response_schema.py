"""
CropNutrientAI – Response Schemas
Pydantic models that define every API response envelope (SW-002).
"""

from pydantic import BaseModel, Field
from app.core.constants import DeficiencyClass, SeverityLevel, CropType


class ClassProbabilities(BaseModel):
    """Softmax probability for each of the six output classes."""

    nitrogen_deficient: float = Field(ge=0.0, le=1.0)
    phosphorus_deficient: float = Field(ge=0.0, le=1.0)
    potassium_deficient: float = Field(ge=0.0, le=1.0)
    iron_deficient: float = Field(ge=0.0, le=1.0)
    zinc_deficient: float = Field(ge=0.0, le=1.0)
    healthy: float = Field(ge=0.0, le=1.0)


class SecondaryPrediction(BaseModel):
    """
    Returned when the second-highest class probability exceeds the configured
    threshold (FR-003 – multi-label surfaces as secondary predictions).
    """

    deficiency_class: DeficiencyClass
    confidence: float = Field(ge=0.0, le=1.0)


class DiagnosisResponse(BaseModel):
    """
    Primary response envelope for POST /api/v1/diagnose (SW-002).

    All fields are documented here; optional fields are None when not
    applicable (e.g., secondary_prediction when no second class crosses
    the threshold; heatmap_url if Grad-CAM generation failed gracefully).
    """

    # ── Core prediction ────────────────────────────────────────────────────────
    diagnosis_id: str = Field(
        description="UUID of the stored diagnosis record (FR-008).",
        examples=["d4f1e2a3-8b9c-4f5d-a6e7-1234567890ab"],
    )
    deficiency_class: DeficiencyClass = Field(
        description="Primary predicted deficiency category (FR-003).",
    )
    confidence: float = Field(
        ge=0.0,
        le=1.0,
        description="Softmax probability of the predicted class (0–1).",
    )
    severity: SeverityLevel = Field(
        description="Estimated severity derived from model confidence (FR-006).",
    )
    secondary_prediction: SecondaryPrediction | None = Field(
        default=None,
        description=(
            "Second-highest class when its probability exceeds "
            "SECONDARY_PREDICTION_THRESHOLD (FR-003)."
        ),
    )

    # ── Class distribution ─────────────────────────────────────────────────────
    class_probabilities: ClassProbabilities = Field(
        description="Full probability distribution across all six classes (SW-002).",
    )

    # ── Interpretability ───────────────────────────────────────────────────────
    heatmap_url: str | None = Field(
        default=None,
        description=(
            "Time-limited signed S3 URL pointing to the Grad-CAM heatmap overlay "
            "image (FR-005).  Valid for HEATMAP_URL_EXPIRY_SECONDS seconds."
        ),
    )

    # ── Diagnostic report ──────────────────────────────────────────────────────
    crop_type: CropType | None = Field(
        default=None,
        description="Crop type used for this diagnosis.",
    )
    report_summary: str = Field(
        description="One-paragraph plain-language description of the diagnosis (FR-006).",
    )
    symptom_description: str = Field(
        description="Human-readable description of the visible symptoms detected.",
    )
    recommendations: list[str] = Field(
        description=(
            "Ordered list of corrective actions with ICAR-aligned dosage rates (FR-006)."
        ),
    )

    # ── Metadata ───────────────────────────────────────────────────────────────
    processing_time_ms: float = Field(
        description="Server-side wall-clock time from image receipt to response (ms).",
    )
    model_version: str = Field(
        description="Semantic version tag of the inference model used.",
        examples=["1.0.0"],
    )
    disclaimer: str = Field(
        default=(
            "AI-generated advice should be validated by a certified agronomist "
            "before large-scale application.  — CropNutrientAI v1.0"
        ),
        description="Mandatory disclaimer required by Section 3.6.3 of the SRS.",
    )


class HealthCheckResponse(BaseModel):
    status: str = "ok"
    version: str
    model_loaded: bool