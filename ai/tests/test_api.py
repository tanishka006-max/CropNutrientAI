"""
CropNutrientAI – API Integration Tests
Tests the /api/v1/diagnose endpoint and /health endpoint.
Requires: pytest, httpx, Pillow
"""

from __future__ import annotations

import io

import numpy as np
import pytest
from fastapi.testclient import TestClient
from PIL import Image

# Adjust the import path as needed
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.api.main import app

client = TestClient(app)


def _make_jpeg_bytes(width: int = 300, height: int = 300) -> bytes:
    """Create a random in-memory JPEG image for testing."""
    arr = np.random.randint(0, 256, (height, width, 3), dtype=np.uint8)
    img = Image.fromarray(arr, mode="RGB")
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()


def _make_png_bytes(width: int = 300, height: int = 300) -> bytes:
    arr = np.random.randint(0, 256, (height, width, 3), dtype=np.uint8)
    img = Image.fromarray(arr, mode="RGB")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


# ── Health check ───────────────────────────────────────────────────────────────

class TestHealthEndpoint:
    def test_health_returns_200(self):
        resp = client.get("/health")
        assert resp.status_code == 200

    def test_health_response_schema(self):
        data = client.get("/health").json()
        assert "status" in data
        assert "version" in data
        assert "model_loaded" in data
        assert data["status"] == "ok"


# ── Diagnose endpoint – happy path ─────────────────────────────────────────────

class TestDiagnoseHappyPath:
    def test_jpeg_upload_returns_200(self):
        jpeg = _make_jpeg_bytes()
        resp = client.post(
            "/api/v1/diagnose",
            files={"image": ("leaf.jpg", jpeg, "image/jpeg")},
        )
        assert resp.status_code == 200

    def test_png_upload_returns_200(self):
        png = _make_png_bytes()
        resp = client.post(
            "/api/v1/diagnose",
            files={"image": ("leaf.png", png, "image/png")},
        )
        assert resp.status_code == 200

    def test_response_contains_required_fields(self):
        """Verify all SW-002 required fields are present in the response."""
        jpeg = _make_jpeg_bytes()
        data = client.post(
            "/api/v1/diagnose",
            files={"image": ("leaf.jpg", jpeg, "image/jpeg")},
        ).json()

        required = [
            "diagnosis_id",
            "deficiency_class",
            "confidence",
            "severity",
            "class_probabilities",
            "report_summary",
            "symptom_description",
            "recommendations",
            "processing_time_ms",
            "model_version",
            "disclaimer",
        ]
        for field in required:
            assert field in data, f"Missing required field: {field}"

    def test_confidence_in_valid_range(self):
        jpeg = _make_jpeg_bytes()
        data = client.post(
            "/api/v1/diagnose",
            files={"image": ("leaf.jpg", jpeg, "image/jpeg")},
        ).json()
        assert 0.0 <= data["confidence"] <= 1.0

    def test_class_probabilities_sum_to_one(self):
        jpeg = _make_jpeg_bytes()
        data = client.post(
            "/api/v1/diagnose",
            files={"image": ("leaf.jpg", jpeg, "image/jpeg")},
        ).json()
        probs = data["class_probabilities"]
        total = sum(probs.values())
        assert abs(total - 1.0) < 0.01, f"Probabilities sum to {total}, expected ~1.0"

    def test_with_metadata_crop_type(self):
        import json
        jpeg = _make_jpeg_bytes()
        meta = json.dumps({"crop_type": "rice"})
        resp = client.post(
            "/api/v1/diagnose",
            files={"image": ("leaf.jpg", jpeg, "image/jpeg")},
            data={"metadata": meta},
        )
        assert resp.status_code == 200
        assert resp.json()["crop_type"] == "rice"


# ── Diagnose endpoint – validation errors (FR-001) ────────────────────────────

class TestDiagnoseValidationErrors:
    def test_rejects_oversized_file(self):
        """Files > 10 MB must be rejected with 400."""
        big = b"\xff\xd8\xff" + b"A" * (11 * 1024 * 1024)   # fake JPEG magic + padding
        resp = client.post(
            "/api/v1/diagnose",
            files={"image": ("big.jpg", big, "image/jpeg")},
        )
        assert resp.status_code == 400

    def test_rejects_small_image(self):
        """Images below 200×200 px must be rejected."""
        arr = np.zeros((100, 100, 3), dtype=np.uint8)
        img = Image.fromarray(arr)
        buf = io.BytesIO()
        img.save(buf, format="JPEG")
        resp = client.post(
            "/api/v1/diagnose",
            files={"image": ("small.jpg", buf.getvalue(), "image/jpeg")},
        )
        assert resp.status_code == 400

    def test_rejects_non_image_file(self):
        """Plain text files must be rejected."""
        resp = client.post(
            "/api/v1/diagnose",
            files={"image": ("data.txt", b"hello world", "text/plain")},
        )
        assert resp.status_code == 400

    def test_rejects_invalid_metadata_json(self):
        jpeg = _make_jpeg_bytes()
        resp = client.post(
            "/api/v1/diagnose",
            files={"image": ("leaf.jpg", jpeg, "image/jpeg")},
            data={"metadata": "not-valid-json"},
        )
        assert resp.status_code == 422