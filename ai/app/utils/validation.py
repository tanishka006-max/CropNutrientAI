"""
CropNutrientAI – Input Validation
All validation logic for uploaded images (FR-001).
"""

import imghdr
import io
from typing import Optional

import numpy as np
from PIL import Image

from app.core.config import get_settings
from app.core.logger import get_logger

settings = get_settings()
logger = get_logger(__name__)


class ImageValidationError(ValueError):
    """Raised when an uploaded image fails any validation check (FR-001)."""


def validate_image_bytes(raw: bytes) -> None:
    """
    Validate an uploaded image against all constraints defined in FR-001.

    Checks performed (in order):
      1. File size ≤ MAX_IMAGE_SIZE_BYTES (10 MB).
      2. MIME type is JPEG or PNG (based on magic bytes, not the Content-Type
         header which can be spoofed).
      3. Image can be decoded as a valid raster image.
      4. Minimum dimension ≥ MIN_IMAGE_DIMENSION (200 px) on both axes.

    Args:
        raw: Raw bytes of the uploaded file.

    Raises:
        ImageValidationError: If any check fails.
    """
    # ── 1. Size check ──────────────────────────────────────────────────────────
    if len(raw) > settings.MAX_IMAGE_SIZE_BYTES:
        raise ImageValidationError(
            f"File size {len(raw) / 1024 / 1024:.1f} MB exceeds the "
            f"{settings.MAX_IMAGE_SIZE_BYTES // 1024 // 1024} MB limit."
        )

    # ── 2. MIME / magic-byte check ─────────────────────────────────────────────
    detected_type = imghdr.what(None, h=raw[:32])
    allowed = {"jpeg", "png"}
    if detected_type not in allowed:
        raise ImageValidationError(
            f"Unsupported image format '{detected_type}'.  "
            f"Only JPEG and PNG are accepted."
        )

    # ── 3. Decodability check ──────────────────────────────────────────────────
    try:
        pil_img = Image.open(io.BytesIO(raw))
        pil_img.verify()          # Raises if file is truncated / corrupt
        # Re-open after verify() which closes the stream
        pil_img = Image.open(io.BytesIO(raw))
        width, height = pil_img.size
    except Exception as exc:
        raise ImageValidationError(f"Image file appears to be corrupt: {exc}") from exc

    # ── 4. Minimum resolution check ────────────────────────────────────────────
    min_dim = settings.MIN_IMAGE_DIMENSION
    if width < min_dim or height < min_dim:
        raise ImageValidationError(
            f"Image resolution {width}×{height} px is below the minimum "
            f"{min_dim}×{min_dim} px required for reliable inference."
        )

    logger.debug(
        "Image validation passed: type=%s size=%d bytes dims=%dx%d",
        detected_type,
        len(raw),
        width,
        height,
    )