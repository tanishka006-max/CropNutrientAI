"""
CropNutrientAI – Image Utilities
Low-level helpers for image I/O and format detection.
"""

import io
from typing import Optional

import cv2
import numpy as np
from PIL import Image

from app.core.logger import get_logger

logger = get_logger(__name__)


def decode_image_bytes(raw: bytes) -> np.ndarray:
    """
    Decode raw image bytes (JPEG/PNG) into a BGR NumPy array (H×W×3).

    Uses OpenCV for consistency with the rest of the pipeline.  Falls back
    to Pillow for edge-case formats that OpenCV cannot handle.

    Args:
        raw: Raw bytes of the uploaded image file.

    Returns:
        NumPy array with dtype uint8 and shape (H, W, 3) in BGR colour order.

    Raises:
        ValueError: If the bytes cannot be decoded as a valid image.
    """
    arr = np.frombuffer(raw, dtype=np.uint8)
    img_bgr = cv2.imdecode(arr, cv2.IMREAD_COLOR)

    if img_bgr is None:
        # Fallback: try Pillow
        try:
            pil_img = Image.open(io.BytesIO(raw)).convert("RGB")
            img_bgr = cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)
        except Exception as exc:
            raise ValueError(f"Cannot decode image bytes: {exc}") from exc

    return img_bgr


def bgr_to_rgb(img_bgr: np.ndarray) -> np.ndarray:
    """Convert a BGR OpenCV array to RGB."""
    return cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)


def encode_image_to_jpeg_bytes(img: np.ndarray, quality: int = 85) -> bytes:
    """
    Encode a NumPy image (BGR or RGB) to JPEG bytes.

    Args:
        img: Image array (H×W×3).
        quality: JPEG quality factor (0–100).  Default 85 balances
                 size vs visual fidelity for heatmap storage.

    Returns:
        JPEG-encoded bytes.
    """
    success, buf = cv2.imencode(".jpg", img, [cv2.IMWRITE_JPEG_QUALITY, quality])
    if not success:
        raise RuntimeError("cv2.imencode failed to produce JPEG output.")
    return buf.tobytes()


def get_image_dimensions(img: np.ndarray) -> tuple[int, int]:
    """Return (height, width) of a NumPy image."""
    h, w = img.shape[:2]
    return h, w


def resize_for_display(
    img: np.ndarray,
    max_side: int = 800,
) -> np.ndarray:
    """
    Proportionally resize an image so its longest side is ≤ max_side.
    Only shrinks; never upscales.
    """
    h, w = img.shape[:2]
    longest = max(h, w)
    if longest <= max_side:
        return img
    scale = max_side / longest
    new_w, new_h = int(w * scale), int(h * scale)
    return cv2.resize(img, (new_w, new_h), interpolation=cv2.INTER_AREA)