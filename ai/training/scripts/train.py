"""
CropNutrientAI – Model Training Script
Two-phase transfer learning: head-only warm-up → full fine-tuning.

Usage:
    python training/scripts/train.py [--config training/configs/training.yaml]

All randomness is seeded for full reproducibility (MAINT-002).
"""

from __future__ import annotations

import argparse
import os
import random

import numpy as np
import tensorflow as tf
import yaml

# ── Reproducibility seed (MAINT-002) ──────────────────────────────────────────
def set_global_seeds(seed: int) -> None:
    random.seed(seed)
    np.random.seed(seed)
    tf.random.set_seed(seed)
    os.environ["PYTHONHASHSEED"] = str(seed)


def load_config(path: str) -> dict:
    with open(path, "r") as f:
        return yaml.safe_load(f)


def build_augmentation_layer(cfg: dict) -> tf.keras.Sequential:
    """Compose Keras augmentation layers from the config dict."""
    aug_cfg = cfg["augmentation"]
    layers = [
        tf.keras.layers.RandomFlip("horizontal" if aug_cfg["horizontal_flip"] else ""),
        tf.keras.layers.RandomRotation(aug_cfg["rotation_range"] / 360),
        tf.keras.layers.RandomZoom(aug_cfg["zoom_range"]),
        tf.keras.layers.RandomBrightness(
            factor=aug_cfg["brightness_range"][1] - 1.0
        ),
        tf.keras.layers.RandomContrast(
            factor=aug_cfg["contrast_range"][1] - 1.0
        ),
    ]
    return tf.keras.Sequential(layers, name="augmentation")


def make_dataset(
    directory: str,
    image_size: int,
    batch_size: int,
    shuffle: bool = True,
    seed: int = 42,
) -> tf.data.Dataset:
    """Load images from a directory tree using Keras image_dataset_from_directory."""
    ds = tf.keras.utils.image_dataset_from_directory(
        directory,
        image_size=(image_size, image_size),
        batch_size=batch_size,
        shuffle=shuffle,
        seed=seed,
        label_mode="categorical",
    )
    # Normalise to [0, 1] and apply ImageNet standardisation
    imagenet_mean = tf.constant([0.485, 0.456, 0.406])
    imagenet_std  = tf.constant([0.229, 0.224, 0.225])

    def normalise(images, labels):
        images = tf.cast(images, tf.float32) / 255.0
        images = (images - imagenet_mean) / imagenet_std
        return images, labels

    ds = ds.map(normalise, num_parallel_calls=tf.data.AUTOTUNE)
    ds = ds.prefetch(tf.data.AUTOTUNE)
    return ds


def compile_model(
    model: tf.keras.Model,
    learning_rate: float,
) -> tf.keras.Model:
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=learning_rate),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


def get_callbacks(cfg: dict, phase: int) -> list:
    cb_cfg = cfg["callbacks"]
    save_path = cfg["callbacks"]["model_checkpoint"]["filepath"]

    callbacks = [
        tf.keras.callbacks.EarlyStopping(
            monitor=cb_cfg["early_stopping"]["monitor"],
            patience=cb_cfg["early_stopping"]["patience"],
            restore_best_weights=cb_cfg["early_stopping"]["restore_best_weights"],
        ),
        tf.keras.callbacks.ReduceLROnPlateau(
            monitor=cb_cfg["reduce_lr"]["monitor"],
            factor=cb_cfg["reduce_lr"]["factor"],
            patience=cb_cfg["reduce_lr"]["patience"],
            min_lr=cb_cfg["reduce_lr"]["min_lr"],
        ),
        tf.keras.callbacks.ModelCheckpoint(
            filepath=save_path,
            monitor=cb_cfg["model_checkpoint"]["monitor"],
            save_best_only=cb_cfg["model_checkpoint"]["save_best_only"],
            save_format=cb_cfg["model_checkpoint"].get("save_format", "tf"),
        ),
        tf.keras.callbacks.TensorBoard(
            log_dir=f"logs/phase{phase}",
            histogram_freq=1,
        ),
    ]
    return callbacks


def train(config_path: str = "training/configs/training.yaml") -> None:
    cfg = load_config(config_path)
    set_global_seeds(cfg["experiment"]["seed"])

    print(f"[CropNutrientAI] Experiment: {cfg['experiment']['name']}")

    # ── Datasets ───────────────────────────────────────────────────────────────
    data_cfg   = cfg["data"]
    image_size = data_cfg["image_size"]

    train_ds = make_dataset(
        data_cfg["train_dir"], image_size, cfg["phase1"]["batch_size"], shuffle=True
    )
    valid_ds = make_dataset(
        data_cfg["valid_dir"], image_size, cfg["phase1"]["batch_size"], shuffle=False
    )

    # ── Build model ────────────────────────────────────────────────────────────
    # Import here to avoid circular deps at module level
    import sys, os
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(__file__))))
    from app.model.resnet50_model import build_model

    # ── Phase 1: train classification head only ────────────────────────────────
    print("\n[Phase 1] Training classification head (base frozen) …")
    model = build_model(
        num_classes=data_cfg["num_classes"],
        freeze_base=cfg["phase1"]["freeze_base"],
    )
    model = compile_model(model, cfg["phase1"]["learning_rate"])
    model.summary()

    model.fit(
        train_ds,
        validation_data=valid_ds,
        epochs=cfg["phase1"]["epochs"],
        callbacks=get_callbacks(cfg, phase=1),
    )

    # ── Phase 2: fine-tune last residual block ─────────────────────────────────
    print("\n[Phase 2] Fine-tuning (low LR, unfreeze last block) …")
    base_model = model.get_layer("resnet50")
    base_model.trainable = True

    # Freeze all layers before the specified unfreeze point
    unfreeze_from = cfg["phase2"]["unfreeze_from_layer"]
    freeze = True
    for layer in base_model.layers:
        if layer.name == unfreeze_from:
            freeze = False
        layer.trainable = not freeze

    model = compile_model(model, cfg["phase2"]["learning_rate"])

    # Rebuild datasets with the Phase 2 batch size
    train_ds2 = make_dataset(
        data_cfg["train_dir"], image_size, cfg["phase2"]["batch_size"], shuffle=True
    )
    valid_ds2 = make_dataset(
        data_cfg["valid_dir"], image_size, cfg["phase2"]["batch_size"], shuffle=False
    )

    model.fit(
        train_ds2,
        validation_data=valid_ds2,
        epochs=cfg["phase2"]["epochs"],
        callbacks=get_callbacks(cfg, phase=2),
    )

    print("\n[CropNutrientAI] Training complete.  Best model saved to:", cfg["callbacks"]["model_checkpoint"]["filepath"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="CropNutrientAI – Training Script")
    parser.add_argument(
        "--config",
        default="training/configs/training.yaml",
        help="Path to the training YAML configuration file.",
    )
    args = parser.parse_args()
    train(config_path=args.config)