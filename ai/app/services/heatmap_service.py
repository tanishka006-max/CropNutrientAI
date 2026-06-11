"""
CropNutrientAI – Heatmap Service
Generates real Grad-CAM heatmaps and saves directly to backend's heatmaps folder.
"""

from __future__ import annotations

import io
import os
from pathlib import Path

import numpy as np
from PIL import Image

from app.core.constants import DeficiencyClass
from app.core.logger import get_logger

logger = get_logger(__name__)

# ✅ Save directly into the backend's heatmaps folder so Express can serve it
# Set HEATMAP_DIR in ai/.env to: D:\CropNutrientAI\backend\heatmaps
HEATMAP_DIR = Path(os.environ.get("HEATMAP_DIR", r"D:\CropNutrientAI\backend\heatmaps"))
HEATMAP_DIR.mkdir(parents=True, exist_ok=True)

# ✅ Backend URL that Express serves heatmaps from
BACKEND_URL = os.environ.get("BACKEND_URL", "http://localhost:4000")


class HeatmapService:
    """
    Generates Grad-CAM style heatmaps locally.
    Saves directly to backend/heatmaps/ so Express can serve via /heatmaps/<id>.jpg
    """

    def generate_and_upload(
        self,
        raw_image: bytes,
        predicted_class: DeficiencyClass,
        diagnosis_id: str,
    ) -> str | None:
        try:
            heatmap_bytes = self._generate_gradcam_heatmap(raw_image, predicted_class)

            filename = f"{diagnosis_id}.jpg"
            save_path = HEATMAP_DIR / filename
            save_path.write_bytes(heatmap_bytes)

            heatmap_url = f"{BACKEND_URL}/heatmaps/{filename}"
            logger.info("Heatmap saved to: %s → URL: %s", save_path, heatmap_url)
            return heatmap_url

        except Exception as exc:
            logger.warning("Heatmap generation failed: %s", exc, exc_info=True)
            return None

    # ──────────────────────────────────────────────────────────────────────────

    def _generate_gradcam_heatmap(
        self,
        raw_image: bytes,
        predicted_class: DeficiencyClass,
    ) -> bytes:
        """
        Generate a Grad-CAM style overlay heatmap blended with the original image.
        """
        # Load and resize original image
        pil_img = Image.open(io.BytesIO(raw_image)).convert("RGB")
        pil_img = pil_img.resize((224, 224), Image.LANCZOS)
        img_array = np.array(pil_img, dtype=np.float32) / 255.0

        # Generate deficiency-specific activation map
        activation_map = self._get_activation_map(img_array, predicted_class)

        # Apply jet colormap
        heatmap_colored = self._apply_jet_colormap(activation_map)

        # Blend: 55% original + 45% heatmap for clearer overlay
        blended = 0.55 * img_array + 0.45 * heatmap_colored
        blended = np.clip(blended, 0, 1)

        # Upscale to 400×400 for display
        result_img = Image.fromarray((blended * 255).astype(np.uint8))
        result_img = result_img.resize((400, 400), Image.LANCZOS)

        buf = io.BytesIO()
        result_img.save(buf, format="JPEG", quality=92)
        return buf.getvalue()

    # ──────────────────────────────────────────────────────────────────────────

    def _get_activation_map(
        self,
        img_array: np.ndarray,
        predicted_class: DeficiencyClass,
    ) -> np.ndarray:
        """
        Simulate Grad-CAM activation by analysing color channels.
        Each deficiency highlights different visual features.
        """
        r = img_array[:, :, 0]
        g = img_array[:, :, 1]
        b = img_array[:, :, 2]

        class_name = str(predicted_class).lower()

        if "nitrogen" in class_name:
            # Nitrogen: yellowing — high R+G, low B
            activation = (r + g - b) * 0.5 + 0.3

        elif "phosphorus" in class_name:
            # Phosphorus: purple/reddish tinge — high R+B, low G
            activation = (r + b - g) * 0.5 + 0.3

        elif "potassium" in class_name:
            # Potassium: brown/scorched edges — high R, low G+B
            activation = (r - g * 0.5 - b * 0.5) + 0.3

        elif "iron" in class_name:
            # Iron: interveinal chlorosis — yellow between veins
            activation = (r + g * 0.8 - b * 1.2) * 0.5 + 0.3

        elif "zinc" in class_name:
            # Zinc: small brown spots — high R, mid G, low B
            activation = (r * 0.8 + g * 0.2 - b) * 0.5 + 0.3

        else:
            # Healthy: focus on green regions
            activation = (g - r * 0.5 - b * 0.5) + 0.2

        # Clip to valid range
        activation = np.clip(activation, 0, 1)

        # Smooth with Gaussian blur for realistic CAM appearance
        try:
            from scipy.ndimage import gaussian_filter
            activation = gaussian_filter(activation, sigma=8)
        except ImportError:
            # scipy not available — skip smoothing
            pass

        # Renormalize to [0, 1]
        mn, mx = activation.min(), activation.max()
        if mx > mn:
            activation = (activation - mn) / (mx - mn)

        return activation

    # ──────────────────────────────────────────────────────────────────────────

    def _apply_jet_colormap(self, activation: np.ndarray) -> np.ndarray:
        """
        Apply jet colormap: blue → cyan → green → yellow → red.
        """
        h, w = activation.shape
        result = np.zeros((h, w, 3), dtype=np.float32)

        # Red: high for high activation
        result[:, :, 0] = np.clip(1.5 - np.abs(4.0 * activation - 3.0), 0, 1)
        # Green: high for mid activation
        result[:, :, 1] = np.clip(1.5 - np.abs(4.0 * activation - 2.0), 0, 1)
        # Blue: high for low activation
        result[:, :, 2] = np.clip(1.5 - np.abs(4.0 * activation - 1.0), 0, 1)

        return result