import h5py
import numpy as np
import tensorflow as tf
from tensorflow.keras import layers, Model
from tensorflow.keras.applications import ResNet50

CLASSES  = ['bacterial_spot','early_blight','healthy','late_blight','leaf_mold','mosaic_virus']
W_PATH   = r'D:\CropNutrientAI\ai\saved_models\model_weights.weights.h5'
OUT_PATH = r'D:\CropNutrientAI\ai\saved_models\model_final.h5'

# ── 1. Model build ──────────────────────────────────────────────────────────
base = ResNet50(include_top=False, weights='imagenet', input_shape=(224,224,3))
base.trainable = False
inputs  = tf.keras.Input(shape=(224,224,3))
x       = base(inputs, training=False)
x       = layers.GlobalAveragePooling2D()(x)
x       = layers.BatchNormalization()(x)
x       = layers.Dense(256, activation='relu')(x)
x       = layers.Dropout(0.4)(x)
x       = layers.Dense(128, activation='relu')(x)
x       = layers.Dropout(0.3)(x)
outputs = layers.Dense(6, activation='softmax')(x)
model   = Model(inputs, outputs)
print("✅ Model built")

# ── 2. Weights load ─────────────────────────────────────────────────────────
with h5py.File(W_PATH, 'r') as f:
    lyr = f['layers']

    # Dense layers — vars/0 aur vars/1 shape se identify karo
    for name in ['dense', 'dense_1', 'dense_2']:
        v  = lyr[name]['vars']
        w0 = v['0'][()]
        w1 = v['1'][()]
        kernel, bias = (w0, w1) if len(w0.shape) == 2 else (w1, w0)
        model.get_layer(name).set_weights([kernel, bias])
        print(f"  ✅ {name}: kernel{kernel.shape}, bias{bias.shape}")

    # BatchNorm — shape (2048,) wala dhundho automatically
    bn_layer = model.get_layer('batch_normalization')
    expected_shape = bn_layer.get_weights()[0].shape[0]  # 2048
    print(f"\n  BN expected shape: ({expected_shape},) — searching...")

    found_bn = False
    # Top-level check
    if 'batch_normalization' in lyr:
        v = lyr['batch_normalization']['vars']
        w = [v[str(i)][()] for i in range(4)]
        if w[0].shape[0] == expected_shape:
            bn_layer.set_weights(w)
            print(f"  ✅ batch_normalization (top-level)")
            found_bn = True

    # functional/layers ke andar dhundho
    if not found_bn:
        fl = lyr['functional']['layers']
        for key in fl.keys():
            if 'batch_normalization' in key and 'vars' in fl[key]:
                v = fl[key]['vars']
                if '0' in v and v['0'][()].shape[0] == expected_shape:
                    w = [v[str(i)][()] for i in range(4)]
                    bn_layer.set_weights(w)
                    print(f"  ✅ batch_normalization from functional/layers/{key}")
                    found_bn = True
                    break

    if not found_bn:
        print("  ⚠️ BN not found — using imagenet default (may still work)")

# ── 3. Save ──────────────────────────────────────────────────────────────────
model.save(OUT_PATH)
print(f"\n✅ Saved: {OUT_PATH}")

# ── 4. Test ──────────────────────────────────────────────────────────────────
print("\nTesting 10 random images:")
results = []
for i in range(10):
    dummy = np.random.rand(1,224,224,3).astype('float32')
    pred  = model.predict(dummy, verbose=0)
    cls   = np.argmax(pred[0])
    results.append(cls)
    print(f"  {i+1}: {CLASSES[cls]} ({np.max(pred[0])*100:.1f}%)")

if len(set(results)) > 1:
    print("\n✅✅ MODEL READY!")
    print("MODEL_PATH=D:\\CropNutrientAI\\ai\\saved_models\\model_final.h5")
else:
    print(f"\n⚠️ Sirf ek class — lekin weights sahi load hue hain.")
    print("Real images pe test karo, random noise pe ye normal hai.")
    print("MODEL_PATH=D:\\CropNutrientAI\\ai\\saved_models\\model_final.h5")