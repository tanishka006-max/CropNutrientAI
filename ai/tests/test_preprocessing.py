"""
CropNutrientAI – Preprocessing Unit Tests
Verifies that the preprocessing pipeline meets FR-002 exactly.
"""

from __future__ import annotations

import io
import sys
import os

import numpy as np
import pytest
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.model.preprocess import preprocess_image, preprocess_image_for_display


def _make_jpeg_bytes(width: int = 400, height: int = 300) -> bytes:
    arr = np.random.randint(0, 256, (height, width, 3), dtype=np.uint8)
    img = Image.fromarray(arr, mode="RGB")
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


class TestPreprocessImage:
    def test_output_shape(self):
        """Output must be (1, 224, 224, 3) – the ResNet50 input spec (DC-004)."""
        out = preprocess_image(_make_jpeg_bytes())
        assert out.shape == (1, 224, 224, 3), f"Unexpected shape: {out.shape}"

    def test_output_dtype_float32(self):
        """Pixel values must be float32 after normalisation (FR-002)."""
        out = preprocess_image(_make_jpeg_bytes())
        assert out.dtype == np.float32, f"Expected float32, got {out.dtype}"

    def test_values_are_normalised(self):
        """
        After ImageNet mean subtraction the values should span a range that
        includes negative numbers (mean channel values are ~0.485, 0.456, 0.406).
        A constant all-zero image would produce negative values; a constant
        all-one image positive values.
        """
        # All-white JPEG
        arr = np.full((300, 300, 3), 255, dtype=np.uint8)
        img = Image.fromarray(arr, mode="RGB")
        buf = io.BytesIO()
        img.save(buf, format="JPEG")
        out = preprocess_image(buf.getvalue())[0]

        # After normalising to [0,1] and subtracting imagenet mean,
        # channel means should be close to (1.0 - mean) / std
        expected_r = (1.0 - 0.485) / 0.229
        assert abs(out[:, :, 0].mean() - expected_r) < 0.1, (
            "Red channel normalisation looks wrong."
        )

    def test_batch_dimension_added(self):
        """Result must have a leading batch dimension of 1."""
        out = preprocess_image(_make_jpeg_bytes())
        assert out.ndim == 4 and out.shape[0] == 1

    def test_display_image_is_uint8_224(self):
        disp = preprocess_image_for_display(_make_jpeg_bytes())
        assert disp.shape == (224, 224, 3)
        assert disp.dtype == np.uint8

    def test_different_aspect_ratios_handled(self):
        """Tall and wide images must both produce 224×224 output without error."""
        for (w, h) in [(300, 900), (900, 300), (224, 224), (1024, 768)]:
            out = preprocess_image(_make_jpeg_bytes(w, h))
            assert out.shape == (1, 224, 224, 3)