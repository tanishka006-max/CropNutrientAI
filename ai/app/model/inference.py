"""
CropNutrientAI – Inference Engine
Thread-safe singleton wrapper around the loaded ResNet50 model.
Implements the predict path (FR-003, PR-005).
"""

from __future__ import annotations

import threading
import time
from typing import Optional

import numpy as np

from app.core.config import get_settings
from app.core.logger import get_logger
from app.model.resnet50_model import load_model

settings = get_settings()
logger = get_logger(__name__)

_model = None
_model_lock = threading.Lock()
_model_version = settings.APP_VERSION


def get_model():
    """
    Return the globally loaded Keras model, loading it on first access.

    Using a module-level singleton avoids reloading the ~100 MB model
    weights for each request (crucial for PR-001 latency target).
    """
    global _model
    if _model is None:
        with _model_lock:
            if _model is None:          # double-checked locking
                logger.info("Initialising inference engine …")
                _model = load_model()
    return _model


def is_model_loaded() -> bool:
    """Return True if the model has been loaded into memory."""
    return _model is not None


def get_model_version() -> str:
    return _model_version


def predict(preprocessed_batch: np.ndarray) -> np.ndarray:
    """
    Run forward-pass inference on a pre-processed image batch.

    Args:
        preprocessed_batch: NumPy array of shape (N, 224, 224, 3) and
                            dtype float32 produced by preprocess.preprocess_image().

    Returns:
        NumPy array of shape (N, 6) containing class probabilities (softmax).

    Performance:
        Targets PR-005: ≥ 100 images/second batch throughput on a single
        GPU-equipped instance.  TensorFlow's graph execution handles
        batching automatically.
    """
    model = get_model()

    t0 = time.perf_counter()
    predictions = model.predict(preprocessed_batch, verbose=0)
    elapsed_ms = (time.perf_counter() - t0) * 1000

    logger.debug(
        "Inference: batch_size=%d latency=%.1f ms",
        preprocessed_batch.shape[0],
        elapsed_ms,
    )
    return predictions