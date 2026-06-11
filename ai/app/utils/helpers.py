"""
CropNutrientAI – General Helpers
Miscellaneous utility functions used across the application.
"""

import hashlib
import uuid
from datetime import datetime, timezone


def generate_diagnosis_id() -> str:
    """Return a new UUID4 string for use as a diagnosis record primary key."""
    return str(uuid.uuid4())


def pseudonymise_user_id(raw_user_id: str) -> str:
    """
    Derive a pseudonymous user identifier using SHA-256 (DC-005).

    The original user ID is never stored in association with image data;
    only its SHA-256 digest is persisted alongside diagnosis records.
    """
    return hashlib.sha256(raw_user_id.encode()).hexdigest()


def aggregate_coordinates_to_district(
    latitude: float | None,
    longitude: float | None,
    precision: int = 1,
) -> tuple[float | None, float | None]:
    """
    Round GPS coordinates to 'precision' decimal places.

    At 1 decimal place each degree is ~11 km, which corresponds
    approximately to sub-district / taluka granularity (DC-005).
    """
    if latitude is None or longitude is None:
        return None, None
    return round(latitude, precision), round(longitude, precision)


def utc_now() -> datetime:
    """Return the current UTC timestamp as a timezone-aware datetime."""
    return datetime.now(tz=timezone.utc)


def format_confidence_percent(confidence: float) -> str:
    """Format a 0–1 confidence value as a percentage string, e.g. '87.4 %'."""
    return f"{confidence * 100:.1f} %"