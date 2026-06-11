"""
CropNutrientAI – Model Unit Tests
Validates model architecture, output shape, and post-processing logic.
"""

from __future__ import annotations

import sys
import os

import numpy as np
import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.core.constants import (
    CLASS_INDEX_MAP,
    DeficiencyClass,
    SeverityLevel,
    get_severity,
)
from app.model.postprocess import decode_predictions, softmax


class TestSoftmax:
    def test_output_sums_to_one(self):
        logits = np.array([1.0, 2.0, 3.0, 0.5, -1.0, 0.0])
        probs = softmax(logits)
        assert abs(probs.sum() - 1.0) < 1e-6

    def test_argmax_consistent_with_logits(self):
        logits = np.array([0.1, 0.2, 5.0, 0.0, 0.0, 0.0])
        probs = softmax(logits)
        assert np.argmax(probs) == 2  # largest logit


class TestDecodesPredictions:
    def _make_probs(self, winner_idx: int, confidence: float = 0.80) -> np.ndarray:
        """Create a probability array with a clear winner."""
        probs = np.full(6, (1 - confidence) / 5)
        probs[winner_idx] = confidence
        return probs

    def test_primary_class_correct(self):
        for idx, cls in CLASS_INDEX_MAP.items():
            probs = self._make_probs(idx, 0.90)
            primary, conf, _, _ = decode_predictions(probs)
            assert primary == cls

    def test_confidence_matches_input(self):
        probs = self._make_probs(0, 0.75)
        _, conf, _, _ = decode_predictions(probs)
        assert abs(conf - 0.75) < 0.01

    def test_class_probabilities_sum_to_one(self):
        probs = self._make_probs(3, 0.65)
        _, _, class_probs, _ = decode_predictions(probs)
        total = sum([
            class_probs.nitrogen_deficient,
            class_probs.phosphorus_deficient,
            class_probs.potassium_deficient,
            class_probs.iron_deficient,
            class_probs.zinc_deficient,
            class_probs.healthy,
        ])
        assert abs(total - 1.0) < 0.01

    def test_secondary_prediction_returned_when_above_threshold(self):
        # winner=0 (N), second=1 (P) at 0.25 > 0.20 threshold
        probs = np.array([0.60, 0.25, 0.05, 0.04, 0.03, 0.03])
        _, _, _, secondary = decode_predictions(probs)
        assert secondary is not None
        assert secondary.deficiency_class == DeficiencyClass.PHOSPHORUS

    def test_no_secondary_prediction_when_below_threshold(self):
        # second class only at 0.10 < 0.20 threshold
        probs = np.array([0.85, 0.10, 0.01, 0.01, 0.02, 0.01])
        _, _, _, secondary = decode_predictions(probs)
        assert secondary is None

    def test_handles_raw_logits(self):
        """decode_predictions should apply softmax to unnormalised logits."""
        logits = np.array([10.0, 0.5, 0.5, 0.5, 0.5, 0.5])
        primary, conf, class_probs, _ = decode_predictions(logits)
        assert primary == DeficiencyClass.NITROGEN
        assert conf > 0.90


class TestSeverityMapping:
    def test_mild_range(self):
        assert get_severity(0.55) == SeverityLevel.MILD
        assert get_severity(0.69) == SeverityLevel.MILD

    def test_moderate_range(self):
        assert get_severity(0.70) == SeverityLevel.MODERATE
        assert get_severity(0.89) == SeverityLevel.MODERATE

    def test_severe_range(self):
        assert get_severity(0.90) == SeverityLevel.SEVERE
        assert get_severity(0.99) == SeverityLevel.SEVERE

    def test_low_confidence_returns_mild(self):
        # Very low confidence (model unsure) → mild
        assert get_severity(0.20) == SeverityLevel.MILD


class TestModelArchitecture:
    """Smoke tests for the model building function (requires TF)."""

    @pytest.mark.slow
    def test_build_model_output_shape(self):
        tf = pytest.importorskip("tensorflow")
        from app.model.resnet50_model import build_model
        model = build_model(num_classes=6, freeze_base=True)
        assert model.output_shape == (None, 6)

    @pytest.mark.slow
    def test_build_model_input_shape(self):
        tf = pytest.importorskip("tensorflow")
        from app.model.resnet50_model import build_model
        model = build_model(num_classes=6, freeze_base=True)
        assert model.input_shape == (None, 224, 224, 3)

    @pytest.mark.slow
    def test_frozen_base_has_no_trainable_conv_layers(self):
        tf = pytest.importorskip("tensorflow")
        from app.model.resnet50_model import build_model
        model = build_model(freeze_base=True)
        base = model.get_layer("resnet50")
        conv_layers = [l for l in base.layers if "conv" in l.name]
        trainable_convs = [l for l in conv_layers if l.trainable]
        assert len(trainable_convs) == 0, (
            f"{len(trainable_convs)} conv layers are trainable but should be frozen."
        )