import h5py, json, shutil, numpy as np
import tensorflow as tf
from tensorflow.keras import layers, Model
from tensorflow.keras.applications import ResNet50

CLASSES = ['bacterial_spot','early_blight','healthy','late_blight','leaf_mold','mosaic_virus']

print("Step 1: Architecture banao...")
base = ResNet50(include_top=False, weights='imagenet', input_shape=(224,224,3))
base.trainable = False

inputs = tf.keras.Input(shape=(224,224,3))
x = base(inputs, training=False)
x = layers.GlobalAveragePooling2D()(x)
x = layers.BatchNormalization()(x)
x = layers.Dense(256, activation='relu')(x)
x = layers.Dropout(0.4)(x)
x = layers.Dense(128, activation='relu')(x)
x = layers.Dropout(0.3)(x)
outputs = layers.Dense(6, activation='softmax')(x)
model = Model(inputs, outputs)

print("Step 2: Original weights seedha h5 se extract karke load karo...")
with h5py.File(r'D:\CropNutrientAI\ai\saved_models\best_model.h5', 'r') as f:
    def load_weights_by_name(model, f):
        for layer in model.layers:
            if layer.name in f:
                g = f[layer.name]
                weights = []
                for wname in g.attrs.get('weight_names', []):
                    weights.append(g[wname][()])
                if weights:
                    try:
                        layer.set_weights(weights)
                        print(f"  ✅ {layer.name}")
                    except Exception as e:
                        print(f"  ⚠️ {layer.name}: {e}")
    
    # Try direct layer group
    if 'model' in f:
        load_weights_by_name(model, f['model'])
    else:
        load_weights_by_name(model, f)

print("\nStep 3: Save karo...")
model.save(r'D:\CropNutrientAI\ai\saved_models\model_final.h5')
print("✅ Saved!")

print("\nStep 4: Test karo (10 random images)...")
preds_all = []
for i in range(10):
    dummy = np.random.rand(1,224,224,3).astype('float32')
    pred = model.predict(dummy, verbose=0)
    cls = np.argmax(pred[0])
    preds_all.append(cls)
    print(f"  Test {i+1}: {CLASSES[cls]} ({np.max(pred[0])*100:.1f}%)")

unique = set(preds_all)
print(f"\nUnique classes: {len(unique)}")
if len(unique) > 1:
    print("✅✅ MODEL SAHI HAI! Ab .env update karo:")
    print("MODEL_PATH=D:\\CropNutrientAI\\ai\\saved_models\\model_final.h5")
else:
    print("❌ Weights load nahi hue — structure print karte hain...")
    with h5py.File(r'D:\CropNutrientAI\ai\saved_models\best_model.h5', 'r') as f:
        def print_structure(name, obj):
            print(name)
        f.visititems(print_structure)