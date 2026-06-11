import os
from app.model.preprocess import preprocess_image
from app.model.inference import predict

# Auto-find a test image
test_dir = r"D:\CropNutrientAI\ai\training\dataset\test"
test_image = None
for cls in os.listdir(test_dir):
    cls_dir = os.path.join(test_dir, cls)
    if os.path.isdir(cls_dir):
        imgs = [f for f in os.listdir(cls_dir) if f.endswith(('.jpg', '.JPG', '.jpeg', '.png'))]
        if imgs:
            test_image = os.path.join(cls_dir, imgs[0])
            print(f"Using: {test_image}")
            break

if test_image is None:
    print("No test image found!")
    exit()

print("Reading image bytes...")
with open(test_image, "rb") as f:
    raw_bytes = f.read()
print(f"Image size: {len(raw_bytes)} bytes")

print("Preprocessing...")
batch = preprocess_image(raw_bytes)
print(f"Batch shape: {batch.shape}")

print("Predicting...")
result = predict(batch)
classes = ["bacterial_spot", "early_blight", "healthy", "late_blight", "leaf_mold", "mosaic_virus"]
import numpy as np
print(f"Predicted : {classes[np.argmax(result)]}")
print(f"Confidence: {float(np.max(result)):.4f}")
print("SUCCESS!")