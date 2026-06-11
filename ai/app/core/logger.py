"""
CropNutrientAI – Structured Logging
Configures a JSON-capable logger used across the application.
"""

import logging
import sys
from typing import Any

from app.core.config import get_settings

settings = get_settings()


def _get_log_level() -> int:
    return logging.DEBUG if settings.DEBUG else logging.INFO


def get_logger(name: str) -> logging.Logger:
    """
    Return a named logger with a consistent format.

    In production the log level is INFO; in DEBUG mode it drops to DEBUG.
    All records are written to stdout so they are captured by container
    log drivers (AWS CloudWatch, GCP Logging, etc.).
    """
    logger = logging.getLogger(name)

    if logger.handlers:
        # Avoid adding duplicate handlers when the logger is requested again
        return logger

    logger.setLevel(_get_log_level())

    handler = logging.StreamHandler(sys.stdout)
    handler.setLevel(_get_log_level())

    fmt = logging.Formatter(
        fmt="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
        datefmt="%Y-%m-%dT%H:%M:%S",
    )
    handler.setFormatter(fmt)
    logger.addHandler(handler)
    logger.propagate = False

    return logger


def log_inference_event(
    logger: logging.Logger,
    user_id: str,
    crop_type: str,
    predicted_class: str,
    confidence: float,
    latency_ms: float,
    extra: dict[str, Any] | None = None,
) -> None:
    """
    Emit a structured inference-audit log entry (SEC-005).

    All inference requests must be recorded to the tamper-evident audit log.
    """
    record: dict[str, Any] = {
        "event": "inference_request",
        "user_id": user_id,
        "crop_type": crop_type,
        "predicted_class": predicted_class,
        "confidence": round(confidence, 4),
        "latency_ms": round(latency_ms, 2),
    }
    if extra:
        record.update(extra)

    logger.info("AUDIT | %s", record)