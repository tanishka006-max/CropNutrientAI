"""
CropNutrientAI - Image Preprocessing Pipeline
Implements FR-002: resize and normalise.
"""

import cv2
import numpy as np

from app.core.config import get_settings
from app.core.logger import get_logger
from app.utils.image_utils import decode_image_bytes

settings = get_settings()
logger = get_logger(__name__)

_TARGET_SIZE = (settings.MODEL_INPUT_SIZE, settings.MODEL_INPUT_SIZE)


def preprocess_image(raw_bytes: bytes) -> np.ndarray:
    """
    Full preprocessing pipeline for a raw upload (FR-002).

    Steps:
      1. Decode bytes to BGR NumPy uint8 array.
      2. Convert BGR to RGB.
      3. Resize to target size using bilinear interpolation.
      4. Cast to float32 and normalise to [0.0, 1.0].
      5. Add batch dimension: (H, W, C) to (1, H, W, C).

    Args:
        raw_bytes: Validated raw bytes of a JPEG/PNG upload.

    Returns:
        NumPy array of shape (1, H, W, 3) and dtype float32.
    """
    # Step 1: decode
    img_bgr = decode_image_bytes(raw_bytes)

    # Step 2: BGR to RGB
    img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)

    # Step 3: bilinear resize
    img_resized = cv2.resize(img_rgb, _TARGET_SIZE, interpolation=cv2.INTER_LINEAR)

    # Step 4: normalise to [0, 1]
    img_float = img_resized.astype(np.float32) / 255.0

    # Step 5: batch dimension
    img_batch = np.expand_dims(img_float, axis=0)

    logger.debug(
        "Preprocessing complete: output shape=%s dtype=%s",
        img_batch.shape,
        img_batch.dtype,
    )
    return img_batch


def preprocess_image_for_display(raw_bytes: bytes) -> np.ndarray:
    """
    Produce a display-ready RGB array (not normalised).

    Used when generating Grad-CAM overlays where we need the original
    pixel values to superimpose the heatmap colouring.
    """
    img_bgr = decode_image_bytes(raw_bytes)
    img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
    img_resized = cv2.resize(img_rgb, _TARGET_SIZE, interpolation=cv2.INTER_LINEAR)
    return img_resized