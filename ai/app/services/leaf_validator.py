"""
CropNutrientAI – Leaf Image Validator (Color + Text/Edge Detection)
"""

from __future__ import annotations

import io
from dataclasses import dataclass
import numpy as np
from PIL import Image, ImageFilter
from app.core.logger import get_logger

logger = get_logger(__name__)


@dataclass
class LeafValidationResult:
    is_leaf: bool
    confidence: float
    reason: str


class LeafValidationError(Exception):
    pass


def validate_is_leaf(raw_image: bytes) -> None:
    try:
        img = Image.open(io.BytesIO(raw_image)).convert("RGB")
        img = img.resize((224, 224), Image.LANCZOS)
        arr = np.array(img, dtype=np.float32)

        r, g, b = arr[:,:,0], arr[:,:,1], arr[:,:,2]
        total = float(arr.shape[0] * arr.shape[1])

        mean_r = float(np.mean(r))
        mean_g = float(np.mean(g))
        mean_b = float(np.mean(b))

        max_c = np.maximum(np.maximum(r, g), b)
        min_c = np.minimum(np.minimum(r, g), b)
        sat = np.where(max_c > 10, (max_c - min_c) / (max_c + 1e-6), 0.0)

        # Green pixels
        green_px = (g > r * 1.05) & (g > b * 1.05) & (g > 30)
        yg_px = (g > 80) & (r > 60) & (b < 100) & (g >= r * 0.85) & (g > b * 1.3)
        green_ratio = float(np.sum(green_px | yg_px)) / total
        green_dom = mean_g - max(mean_r, mean_b)

        # Skin tones
        skin = (
            (r > 70) & (g > 35) & (b > 15) &
            (r > g) & (r > b) &
            (r - b > 10) &
            (sat > 0.05) & (sat < 0.75) &
            (r < 245) & (max_c > 60)
        )
        skin_ratio = float(np.sum(skin)) / total

        # White pixels
        white_ratio = float(np.sum((r > 220) & (g > 220) & (b > 220))) / total

        # Vivid red
        red_ratio = float(np.sum((r > 155) & (r > g * 1.5) & (r > b * 1.5))) / total

        # Orange
        orange_ratio = float(np.sum(
            (r > 180) & (g > 80) & (g < 160) & (b < 80) & (r > g * 1.3)
        )) / total

        # Entropy
        hist_g = np.histogram(g.flatten(), bins=32, range=(0, 255))[0]
        prob_g = hist_g / (hist_g.sum() + 1e-6)
        entropy = -float(np.sum(prob_g * np.log(prob_g + 1e-9)))

        # Edge detection
        gray = img.convert("L")
        edges = gray.filter(ImageFilter.FIND_EDGES)
        edge_arr = np.array(edges, dtype=np.float32)
        edge_mean = float(np.mean(edge_arr))
        edge_binary = (edge_arr > 50).astype(np.float32)
        edge_ratio = float(np.mean(edge_binary))

        # Text pattern — top/bottom vs middle
        h = edge_arr.shape[0]
        top_third = edge_arr[:h//3, :]
        bottom_third = edge_arr[2*h//3:, :]
        middle_third = edge_arr[h//3:2*h//3, :]
        top_edge = float(np.mean(top_third > 50))
        bottom_edge = float(np.mean(bottom_third > 50))
        middle_edge = float(np.mean(middle_third > 50))
        text_pattern_score = (top_edge + bottom_edge) / (middle_edge + 0.001)

        # Vivid non-green colors (ads have vivid red/blue/orange blocks)
        vivid_non_green = float(np.sum(
            (sat > 0.5) & ~(green_px | yg_px)
        )) / total

        logger.info(
            "LeafValidator — green=%.3f skin=%.3f white=%.3f "
            "red=%.3f orange=%.3f entropy=%.2f "
            "edge_ratio=%.3f text_pattern=%.2f vivid_ng=%.3f "
            "mean_rgb=(%.0f,%.0f,%.0f)",
            green_ratio, skin_ratio, white_ratio,
            red_ratio, orange_ratio, entropy,
            edge_ratio, text_pattern_score, vivid_non_green,
            mean_r, mean_g, mean_b,
        )

        # ══ REJECTION RULES ═══════════════════════════════════════════

        # Rule 1: Vivid red
        if red_ratio > 0.10:
            raise LeafValidationError(
                "Image contains bright red objects. Please upload a crop leaf photo."
            )

        # Rule 2: Vivid orange
        if orange_ratio > 0.12:
            raise LeafValidationError(
                "Image contains vivid orange tones. Please upload a crop leaf photo."
            )

        # Rule 3: Screenshot/UI
        if white_ratio > 0.60:
            raise LeafValidationError(
                "Image appears to be a screenshot. Please upload a plant leaf photo."
            )

        # ✅ Rule 4: HIGH GREEN = PLANT — pass immediately before any other check
        # Real leaves: green > 0.30. This prevents false rejection of rice/wheat.
        if green_ratio > 0.30:
            logger.info("Leaf validation PASSED — high green=%.2f", green_ratio)
            return

        # Rule 5: AD DETECTION — only when green is NOT dominant
        # Ads: high edges + text pattern + vivid non-green colors
        if edge_ratio > 0.08 and text_pattern_score > 1.2 and vivid_non_green > 0.10:
            raise LeafValidationError(
                "Image appears to be an advertisement or poster. Please upload a crop leaf photo."
            )

        # Rule 6: AD backup — very high edge density
        if edge_ratio > 0.15 and vivid_non_green > 0.15 and green_ratio < 0.25:
            raise LeafValidationError(
                "Image appears to be an advertisement or banner. Please upload a crop leaf photo."
            )

        # Rule 7: Face/person
        if skin_ratio > 0.25 and green_ratio < 0.20:
            raise LeafValidationError(
                "Image appears to contain a person or face. Please upload a plant leaf photo."
            )

        # Rule 8: Skin very dominant
        if skin_ratio > 0.40 and green_ratio < 0.30:
            raise LeafValidationError(
                "Image appears to be a person photo. Please upload a crop leaf photo."
            )

        # Rule 9: Red dominant, no green
        if mean_r > mean_g + 8 and green_ratio < 0.08:
            raise LeafValidationError(
                "Image does not appear to be a plant. Please upload a leaf photo."
            )

        # Rule 10: No green at all
        if green_ratio < 0.03 and green_dom < 0 and entropy < 2.5:
            raise LeafValidationError(
                "Image contains no plant-like colors. Please upload a crop leaf photo."
            )

        logger.info(
            "Leaf validation PASSED — green=%.2f skin=%.2f",
            green_ratio, skin_ratio
        )

    except LeafValidationError:
        raise
    except Exception as exc:
        logger.error("Leaf validation crashed: %s — rejecting image", exc)
        raise LeafValidationError(
            "Could not process this image. Please upload a clear JPEG or PNG crop leaf photo."
        ) from exc