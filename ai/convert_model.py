import tensorflow as tf
from tensorflow.keras import layers, Model
from tensorflow.keras.applications import ResNet50
import numpy as np

print("Building exact architecture...")

base = ResNet50(include_top=False, weights='imagenet', input_shape=(224, 224, 3))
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

print("Loading weights...")
model.load_weights('saved_models/best_model.h5', by_name=True, skip_mismatch=True)

print("Saving fixed model...")
model.save('saved_models/model_fixed.h5')
print("✅ Saved!")

# Test
for i in range(5):
    dummy = np.random.rand(1, 224, 224, 3).astype('float32')
    pred = model.predict(dummy, verbose=0)
    print(f"Test {i+1}: Class={np.argmax(pred[0])} ({['bacterial_spot','early_blight','healthy','late_blight','leaf_mold','mosaic_virus'][np.argmax(pred[0])]}), Conf={np.max(pred[0])*100:.1f}%")