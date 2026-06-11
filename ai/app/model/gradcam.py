"""
CropNutrientAI – Grad-CAM Heatmap Generation
Implements FR-005: Gradient-weighted Class Activation Mapping.

Reference: Selvaraju et al. (2017), "Grad-CAM: Visual Explanations
from Deep Networks via Gradient-based Localization", ICCV.

The heatmap is rendered with the jet colourmap overlaid on the
original resized leaf image (FR-005) and saved as JPEG.
"""

from __future__ import annotations

import cv2
import numpy as np
import tensorflow as tf

from app.core.config import get_settings
from app.core.logger import get_logger
from app.model.inference import get_model

settings = get_settings()
logger = get_logger(__name__)

_GRADCAM_LAYER = settings.GRADCAM_LAYER_NAME       # "conv5_block3_out"
_COLORMAP = settings.GRADCAM_COLORMAP              # cv2.COLORMAP_JET (2)
_ALPHA = 0.5                                        # heatmap blend weight


def generate_gradcam_heatmap(
    preprocessed_batch: np.ndarray,
    class_index: int,
    display_image_rgb: np.ndarray,
) -> np.ndarray:
    """
    Compute a Grad-CAM heatmap and return it blended onto the display image.

    Args:
        preprocessed_batch: Normalised tensor (1, 224, 224, 3) used for
                            inference (same as passed to predict()).
        class_index:        Index of the predicted class (0–5) whose
                            gradient we want to visualise.
        display_image_rgb:  Un-normalised 224×224 RGB array for overlay.

    Returns:
        BGR NumPy array (224, 224, 3) of the heatmap overlay, suitable for
        JPEG encoding and upload to S3 (FR-005).
    """
    model = get_model()

    # ── Build a sub-model that exposes the target conv layer + final output ────
    try:
        grad_model = tf.keras.Model(
            inputs=model.input,
            outputs=[
                model.get_layer(_GRADCAM_LAYER).output,
                model.output,
            ],
        )
    except ValueError as exc:
        logger.error(
            "Grad-CAM layer '%s' not found in model.  Available layers: %s",
            _GRADCAM_LAYER,
            [l.name for l in model.layers],
        )
        raise RuntimeError(
            f"Cannot locate Grad-CAM target layer '{_GRADCAM_LAYER}'."
        ) from exc

    # ── Forward pass with gradient tape ───────────────────────────────────────
    input_tensor = tf.cast(preprocessed_batch, tf.float32)

    with tf.GradientTape() as tape:
        tape.watch(input_tensor)
        conv_outputs, predictions = grad_model(input_tensor, training=False)
        # Score for the target class only
        class_score = predictions[:, class_index]

    # ── Compute gradients of the class score w.r.t. conv feature maps ─────────
    grads = tape.gradient(class_score, conv_outputs)   # (1, h, w, C)

    # Global average pool the gradients over spatial dimensions (h, w)
    pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))  # (C,)

    # Weight each feature map channel by the corresponding pooled gradient
    conv_outputs = conv_outputs[0]                        # (h, w, C)
    heatmap = conv_outputs @ pooled_grads[..., tf.newaxis]  # (h, w, 1)
    heatmap = tf.squeeze(heatmap)                         # (h, w)

    # ReLU: retain only positive influences
    heatmap = tf.maximum(heatmap, 0)

    # Normalise to [0, 1]
    heatmap_np = heatmap.numpy()
    hm_max = heatmap_np.max()
    if hm_max > 0:
        heatmap_np /= hm_max

    # ── Resize heatmap to match input image dimensions (224×224) ──────────────
    heatmap_resized = cv2.resize(heatmap_np, (224, 224))

    # ── Convert to jet colourmap (uint8) ──────────────────────────────────────
    heatmap_uint8 = np.uint8(255 * heatmap_resized)
    heatmap_coloured = cv2.applyColorMap(heatmap_uint8, _COLORMAP)  # BGR

    # ── Overlay on the original display image ─────────────────────────────────
    display_bgr = cv2.cvtColor(display_image_rgb, cv2.COLOR_RGB2BGR)
    overlay = cv2.addWeighted(heatmap_coloured, _ALPHA, display_bgr, 1 - _ALPHA, 0)

    logger.debug("Grad-CAM overlay generated for class_index=%d", class_index)
    return overlay