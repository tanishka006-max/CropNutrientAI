from __future__ import annotations
import os
import numpy as np

os.environ["TF_CPP_MIN_LOG_LEVEL"] = "2"

from app.core.config import get_settings
from app.core.logger import get_logger

logger = get_logger(__name__)
settings = get_settings()

_model = None

def load_model():
    global _model
    if _model is not None:
        return _model

    model_path = str(settings.MODEL_PATH)
    logger.info(f"Loading model from: {model_path}")
    logger.info(f"File exists: {os.path.exists(model_path)}")

    import tensorflow as tf
    from tensorflow.keras import layers, Model
    from tensorflow.keras.applications import ResNet50

    # EXACT architecture from training notebook
    base = ResNet50(
        include_top=False,
        weights='imagenet',
        input_shape=(224, 224, 3)
    )
    base.trainable = False

    inputs = tf.keras.Input(shape=(224, 224, 3))
    x = base(inputs, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.BatchNormalization()(x)
    x = layers.Dense(256, activation='relu')(x)
    x = layers.Dropout(0.4)(x)
    x = layers.Dense(128, activation='relu')(x)
    x = layers.Dropout(0.3)(x)
    outputs = layers.Dense(6, activation='softmax')(x)

    model = Model(inputs, outputs)

    # Weights load karo
    model.load_weights(model_path, by_name=True, skip_mismatch=True)
    logger.info(f"✅ Model loaded! Output shape: {model.output_shape}")

    _model = model
    return _model


def predict(img_array: np.ndarray):
    model = load_model()
    if img_array.ndim == 3:
        img_array = np.expand_dims(img_array, axis=0)
    preds = model.predict(img_array, verbose=0)
    return preds


def get_model_version() -> str:
    return "ResNet50-CropNutrient-v1"