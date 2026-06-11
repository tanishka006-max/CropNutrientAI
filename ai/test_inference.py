import tensorflow as tf
import numpy as np
from PIL import Image
import os

print("Loading model...")
model = tf.keras.models.load_model("saved_models/best_model.h5")
print("Model loaded!")

test_dir = r"D:\CropNutrientAI\ai\training\dataset\test"
test_image = None
for cls in os.listdir(test_dir):
    cls_dir = os.path.join(test_dir, cls)
    if os.path.isdir(cls_dir):
        imgs = os.listdir(cls_dir)
        if imgs:
            test_image = os.path.join(cls_dir, imgs[0])
            print(f"Using test image: {test_image}")
            break

img = Image.open(test_image).convert("RGB").resize((64, 64))
arr = np.array(img) / 255.0
arr = np.expand_dims(arr, axis=0)
pred = model.predict(arr)
classes = ["bacterial_spot", "early_blight", "healthy", "late_blight", "leaf_mold", "mosaic_virus"]
print(f"Predicted : {classes[np.argmax(pred)]}")
print(f"Confidence: {float(np.max(pred)):.4f}")