"""
CropNutrientAI – Model Export Script
Exports the best checkpoint in TensorFlow SavedModel (primary) and
ONNX (secondary portability) formats as required by DC-003.

Usage:
    python training/scripts/export_model.py \
        --model saved_models/best_model \
        --output saved_models/export_v1
"""

from __future__ import annotations

import argparse
import os
import sys

import tensorflow as tf

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(__file__))))


def export_saved_model(model: tf.keras.Model, output_dir: str) -> None:
    """Export to TensorFlow SavedModel format for SageMaker serving (DC-003)."""
    saved_model_path = os.path.join(output_dir, "saved_model")
    print(f"Exporting TF SavedModel → {saved_model_path}")
    tf.saved_model.save(model, saved_model_path)
    print("SavedModel export complete.")


def export_onnx(model: tf.keras.Model, output_dir: str) -> None:
    """
    Export to ONNX format for cross-framework portability (DC-003).
    Requires: pip install tf2onnx
    """
    try:
        import tf2onnx
        import onnx

        onnx_path = os.path.join(output_dir, "model.onnx")
        print(f"Exporting ONNX → {onnx_path}")
        spec = (tf.TensorSpec((None, 224, 224, 3), tf.float32, name="leaf_image"),)
        _, _ = tf2onnx.convert.from_keras(model, input_signature=spec, output_path=onnx_path)
        print("ONNX export complete.")
    except ImportError:
        print(
            "WARNING: tf2onnx not installed.  Skipping ONNX export.  "
            "Install with: pip install tf2onnx"
        )


def export(model_path: str, output_dir: str) -> None:
    os.makedirs(output_dir, exist_ok=True)

    print(f"Loading model from: {model_path}")
    model = tf.keras.models.load_model(model_path)
    model.summary()

    # Validate input/output shapes
    assert model.input_shape == (None, 224, 224, 3), (
        f"Unexpected input shape: {model.input_shape}"
    )
    assert model.output_shape[1] == 6, (
        f"Expected 6 output classes, got: {model.output_shape[1]}"
    )

    export_saved_model(model, output_dir)
    export_onnx(model, output_dir)

    print(f"\nAll export artefacts written to: {output_dir}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="CropNutrientAI – Model Export")
    parser.add_argument("--model",  default="saved_models/best_model")
    parser.add_argument("--output", default="saved_models/export_v1")
    args = parser.parse_args()
    export(args.model, args.output)