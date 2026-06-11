"""
CropNutrientAI – Post-Processing
Converts raw model output logits/probabilities into structured results.
"""

import numpy as np

from app.core.config import get_settings
from app.core.constants import (
    CLASS_INDEX_MAP,
    DeficiencyClass,
    SeverityLevel,
    get_severity,
)
from app.core.logger import get_logger
from app.schemas.response_schema import ClassProbabilities, SecondaryPrediction

settings = get_settings()
logger = get_logger(__name__)


def softmax(logits: np.ndarray) -> np.ndarray:
    """Numerically stable softmax."""
    e = np.exp(logits - np.max(logits))
    return e / e.sum()


def decode_predictions(
    model_output: np.ndarray,
) -> tuple[DeficiencyClass, float, ClassProbabilities, SecondaryPrediction | None]:
    """
    Decode the model's raw output vector into human-readable predictions.

    Args:
        model_output: 1-D NumPy array of shape (6,) containing either raw
                      logits or softmax probabilities from the ResNet50 head.

    Returns:
        Tuple of:
          - primary deficiency class (DeficiencyClass)
          - primary confidence (float, 0–1)
          - full ClassProbabilities object
          - optional SecondaryPrediction (FR-003)
    """
    # Ensure we have a 1-D probability vector
    probs: np.ndarray = model_output.flatten()
    if not np.isclose(probs.sum(), 1.0, atol=0.01):
        # Assume raw logits; apply softmax
        probs = softmax(probs)

    # Primary prediction
    primary_idx = int(np.argmax(probs))
    primary_class = CLASS_INDEX_MAP[primary_idx]
    primary_confidence = float(probs[primary_idx])

    # Build the full probability map
    class_probs = ClassProbabilities(
        nitrogen_deficient=float(probs[0]),
        phosphorus_deficient=float(probs[1]),
        potassium_deficient=float(probs[2]),
        iron_deficient=float(probs[3]),
        zinc_deficient=float(probs[4]),
        healthy=float(probs[5]),
    )

    # Secondary prediction (FR-003)
    secondary: SecondaryPrediction | None = None
    sorted_indices = np.argsort(probs)[::-1]   # descending
    if len(sorted_indices) > 1:
        second_idx = int(sorted_indices[1])
        second_conf = float(probs[second_idx])
        if second_conf >= settings.SECONDARY_PREDICTION_THRESHOLD:
            secondary = SecondaryPrediction(
                deficiency_class=CLASS_INDEX_MAP[second_idx],
                confidence=second_conf,
            )

    logger.debug(
        "Decoded prediction: primary=%s (%.3f) secondary=%s",
        primary_class,
        primary_confidence,
        secondary,
    )
    return primary_class, primary_confidence, class_probs, secondary


def get_severity_from_confidence(confidence: float) -> SeverityLevel:
    """Thin wrapper kept for import convenience."""
    return get_severity(confidence)