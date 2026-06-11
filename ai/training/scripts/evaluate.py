"""
CropNutrientAI – Model Evaluation Script
Computes all metrics required by Section 3.6.1 of the SRS before
a trained model may be promoted to production.

Metrics computed:
  - Overall and per-class top-1 accuracy   (≥ 90 % threshold)
  - Per-class precision and recall          (≥ 85 % threshold)
  - Macro-averaged F1-score                 (≥ 0.88 threshold)
  - 6×6 confusion matrix
  - Per-class AUC-ROC                       (≥ 0.95 threshold)

Usage:
    python training/scripts/evaluate.py \
        --model  saved_models/best_model \
        --data   training/dataset/test \
        --config training/configs/training.yaml
"""

from __future__ import annotations

import argparse
import json
import sys
import os

import numpy as np
import tensorflow as tf
import yaml
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    roc_auc_score,
)

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(__file__))))


def load_config(path: str) -> dict:
    with open(path) as f:
        return yaml.safe_load(f)


def make_test_dataset(
    directory: str, image_size: int, batch_size: int = 32
) -> tf.data.Dataset:
    ds = tf.keras.utils.image_dataset_from_directory(
        directory,
        image_size=(image_size, image_size),
        batch_size=batch_size,
        shuffle=False,
        label_mode="categorical",
    )
    imagenet_mean = tf.constant([0.485, 0.456, 0.406])
    imagenet_std  = tf.constant([0.229, 0.224, 0.225])

    def normalise(images, labels):
        images = tf.cast(images, tf.float32) / 255.0
        images = (images - imagenet_mean) / imagenet_std
        return images, labels

    return ds.map(normalise, num_parallel_calls=tf.data.AUTOTUNE).prefetch(tf.data.AUTOTUNE)


def evaluate(model_path: str, data_dir: str, config_path: str) -> dict:
    cfg = load_config(config_path)
    data_cfg = cfg["data"]
    thresholds = cfg["evaluation"]
    class_names: list[str] = data_cfg["class_names"]

    print(f"Loading model from: {model_path}")
    model = tf.keras.models.load_model(model_path)

    test_ds = make_test_dataset(data_dir, data_cfg["image_size"])

    # ── Collect ground-truth and predictions ───────────────────────────────────
    y_true_ohe = np.vstack([y for _, y in test_ds])       # one-hot
    y_pred_prob = model.predict(test_ds, verbose=1)        # softmax probs

    y_true = np.argmax(y_true_ohe, axis=1)
    y_pred = np.argmax(y_pred_prob, axis=1)

    # ── Overall accuracy ───────────────────────────────────────────────────────
    accuracy = float(np.mean(y_true == y_pred))
    print(f"\nOverall Top-1 Accuracy: {accuracy:.4f}  (threshold ≥ {thresholds['min_overall_accuracy']})")

    # ── Classification report (per-class P / R / F1) ──────────────────────────
    report_str = classification_report(y_true, y_pred, target_names=class_names, digits=4)
    report_dict = classification_report(y_true, y_pred, target_names=class_names, output_dict=True)
    print("\nClassification Report:\n", report_str)

    macro_f1 = report_dict["macro avg"]["f1-score"]
    print(f"Macro F1-Score: {macro_f1:.4f}  (threshold ≥ {thresholds['min_macro_f1']})")

    # ── Confusion matrix ───────────────────────────────────────────────────────
    cm = confusion_matrix(y_true, y_pred)
    print("\nConfusion Matrix (rows=true, cols=predicted):")
    header = "       " + "  ".join(f"{n[:5]:>5}" for n in class_names)
    print(header)
    for i, row in enumerate(cm):
        print(f"{class_names[i][:5]:>5}  " + "  ".join(f"{v:5d}" for v in row))

    # ── AUC-ROC (one-vs-rest) ──────────────────────────────────────────────────
    auc_scores = roc_auc_score(y_true_ohe, y_pred_prob, average=None)
    print("\nPer-class AUC-ROC:")
    for name, auc in zip(class_names, auc_scores):
        flag = "✓" if auc >= thresholds["min_auc_roc"] else "✗ BELOW THRESHOLD"
        print(f"  {name:30s}: {auc:.4f} {flag}")
    macro_auc = float(np.mean(auc_scores))
    print(f"Macro AUC-ROC: {macro_auc:.4f}")

    # ── Gate check ────────────────────────────────────────────────────────────
    print("\n── Production Readiness Gate ─────────────────────────────────────")
    failures: list[str] = []

    if accuracy < thresholds["min_overall_accuracy"]:
        failures.append(f"Overall accuracy {accuracy:.4f} < {thresholds['min_overall_accuracy']}")

    if macro_f1 < thresholds["min_macro_f1"]:
        failures.append(f"Macro F1 {macro_f1:.4f} < {thresholds['min_macro_f1']}")

    for name, auc in zip(class_names, auc_scores):
        if auc < thresholds["min_auc_roc"]:
            failures.append(f"AUC-ROC for '{name}' {auc:.4f} < {thresholds['min_auc_roc']}")

    for cls_name in class_names:
        stats = report_dict.get(cls_name, {})
        if stats.get("precision", 0) < thresholds["min_per_class_precision"]:
            failures.append(f"Precision for '{cls_name}' below threshold")
        if stats.get("recall", 0) < thresholds["min_per_class_recall"]:
            failures.append(f"Recall for '{cls_name}' below threshold")

    if failures:
        print("FAILED – Model does NOT meet production quality gates:")
        for f in failures:
            print(f"  ✗ {f}")
        sys.exit(1)
    else:
        print("PASSED – All quality gates met.  Model is production-ready.")

    return {
        "accuracy": accuracy,
        "macro_f1": macro_f1,
        "macro_auc": macro_auc,
        "per_class": report_dict,
        "confusion_matrix": cm.tolist(),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="CropNutrientAI – Evaluation Script")
    parser.add_argument("--model",  default="saved_models/best_model")
    parser.add_argument("--data",   default="training/dataset/test")
    parser.add_argument("--config", default="training/configs/training.yaml")
    args = parser.parse_args()
    results = evaluate(args.model, args.data, args.config)
    out_path = "evaluation_results.json"
    with open(out_path, "w") as f:
        json.dump(results, f, indent=2)
    print(f"\nFull results saved to: {out_path}")