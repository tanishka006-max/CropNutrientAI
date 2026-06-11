"""
CropNutrientAI – Prediction Service
Orchestrates the full inference pipeline: validation → leaf check →
preprocessing → model inference → post-processing → report assembly.
"""

from __future__ import annotations

import time

from app.core.config import get_settings
from app.core.constants import (
    AGRONOMIC_KNOWLEDGE,
    CropType,
    DeficiencyClass,
)
from app.core.logger import get_logger, log_inference_event
from app.model.inference import get_model_version, predict
from app.model.postprocess import decode_predictions, get_severity_from_confidence
from app.model.preprocess import preprocess_image, preprocess_image_for_display
from app.schemas.response_schema import DiagnosisResponse
from app.utils.helpers import (
    aggregate_coordinates_to_district,
    format_confidence_percent,
    generate_diagnosis_id,
    pseudonymise_user_id,
    utc_now,
)
from app.utils.validation import validate_image_bytes

# ✅ Import leaf validator
from app.services.leaf_validator import validate_is_leaf, LeafValidationError

settings = get_settings()
logger = get_logger(__name__)


class PredictionService:
    """
    Stateless service that accepts a raw image upload and returns a fully
    populated DiagnosisResponse.
    """

    def diagnose(
        self,
        raw_image: bytes,
        user_id: str,
        crop_type: CropType | None = None,
        latitude: float | None = None,
        longitude: float | None = None,
        heatmap_url: str | None = None,
    ) -> DiagnosisResponse:
        wall_start = time.perf_counter()

        # ── 1. Validate file format ────────────────────────────────────────────
        validate_image_bytes(raw_image)

        # ── 2. ✅ Validate it's actually a crop leaf (Claude Vision) ───────────
        # Raises LeafValidationError if the image is not a plant leaf
        validate_is_leaf(raw_image)

        # ── 3. Preprocess ──────────────────────────────────────────────────────
        batch = preprocess_image(raw_image)

        # ── 4. Inference ───────────────────────────────────────────────────────
        raw_output = predict(batch)
        probs_1d = raw_output[0]

        # ── 5. Post-process ────────────────────────────────────────────────────
        primary_class, confidence, class_probs, secondary = decode_predictions(probs_1d)
        severity = get_severity_from_confidence(confidence)

        # ── 6. Report assembly ─────────────────────────────────────────────────
        knowledge = AGRONOMIC_KNOWLEDGE.get(primary_class, {})
        description: str = knowledge.get("description", "")
        symptoms: str = knowledge.get("symptoms", "")
        recommendations: list[str] = knowledge.get("recommendations", [])

        report_summary = self._build_report_summary(
            primary_class, confidence, severity, crop_type
        )

        # ── 7. Compliance ──────────────────────────────────────────────────────
        agg_lat, agg_lon = aggregate_coordinates_to_district(latitude, longitude)
        pseudo_uid = pseudonymise_user_id(user_id)

        diagnosis_id = generate_diagnosis_id()
        elapsed_ms = (time.perf_counter() - wall_start) * 1000

        # ── 8. Audit log ───────────────────────────────────────────────────────
        log_inference_event(
            logger=logger,
            user_id=pseudo_uid,
            crop_type=crop_type.value if crop_type else "unknown",
            predicted_class=primary_class.value,
            confidence=confidence,
            latency_ms=elapsed_ms,
            extra={
                "diagnosis_id": diagnosis_id,
                "severity": severity.value,
                "lat": agg_lat,
                "lon": agg_lon,
            },
        )

        return DiagnosisResponse(
            diagnosis_id=diagnosis_id,
            deficiency_class=primary_class,
            confidence=confidence,
            severity=severity,
            secondary_prediction=secondary,
            class_probabilities=class_probs,
            heatmap_url=heatmap_url,
            crop_type=crop_type,
            report_summary=report_summary,
            symptom_description=symptoms,
            recommendations=recommendations,
            processing_time_ms=round(elapsed_ms, 2),
            model_version=get_model_version(),
        )

    @staticmethod
    def _build_report_summary(
        deficiency_class: DeficiencyClass,
        confidence: float,
        severity,
        crop_type: CropType | None,
    ) -> str:
        crop_str = crop_type.value.capitalize() if crop_type else "The crop"
        pct = format_confidence_percent(confidence)

        if deficiency_class == DeficiencyClass.HEALTHY:
            return (
                f"{crop_str} leaf appears healthy (model confidence: {pct}).  "
                "No nutrient deficiency was detected.  Continue your current "
                "fertilisation programme and monitor regularly."
            )

        return (
            f"{crop_str} leaf shows signs of {deficiency_class.value} "
            f"({severity.value.lower()} severity; model confidence: {pct}).  "
            "Remediation recommendations are listed below.  Please validate "
            "with a certified agronomist before large-scale application."
        )