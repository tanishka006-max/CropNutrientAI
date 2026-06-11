import numpy as np
import tensorflow as tf
from tensorflow.keras.preprocessing import image
import os

CLASSES = ['bacterial_spot','early_blight','healthy','late_blight','leaf_mold','mosaic_virus']
model = tf.keras.models.load_model(r'D:\CropNutrientAI\ai\saved_models\model_final.h5', compile=False)

dataset = r'D:\CropNutrientAI\ai\training\dataset\valid'
for cls_folder in os.listdir(dataset):
    folder = os.path.join(dataset, cls_folder)
    imgs = os.listdir(folder)
    if imgs:
        img_path = os.path.join(folder, imgs[0])
        img = image.load_img(img_path, target_size=(224,224))
        arr = image.img_to_array(img) / 255.0
        arr = np.expand_dims(arr, 0)
        pred = model.predict(arr, verbose=0)
        print(f'Actual: {cls_folder} -> Predicted: {CLASSES[np.argmax(pred[0])]} ({np.max(pred[0])*100:.1f}%)')