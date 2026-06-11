"""
Organizes New Plant Diseases Dataset into 6 classes for CropNutrientAI.
Uses ALL 38 folders — supports any crop type.
Splits into train (70%) / valid (15%) / test (15%).
"""

from pathlib import Path
import shutil, random

random.seed(42)

# ── Paths ─────────────────────────────────────────────────────────────────────
SOURCE = Path(r'D:\CropNutrientAI\NewDataset\New Plant Diseases Dataset(Augmented)\New Plant Diseases Dataset(Augmented)\train')
DEST   = Path(r'D:\CropNutrientAI\ai\training\dataset')

# ── Map ALL 38 folders to 6 classes ──────────────────────────────────────────
CLASS_MAP = {
    'healthy': [
        'Apple___healthy',
        'Blueberry___healthy',
        'Cherry_(including_sour)___healthy',
        'Corn_(maize)___healthy',
        'Grape___healthy',
        'Peach___healthy',
        'Pepper,_bell___healthy',
        'Potato___healthy',
        'Raspberry___healthy',
        'Soybean___healthy',
        'Strawberry___healthy',
        'Tomato___healthy',
    ],
    'early_blight': [
        'Tomato___Early_blight',
        'Potato___Early_blight',
        'Apple___Apple_scab',
        'Strawberry___Leaf_scorch',
    ],
    'late_blight': [
        'Tomato___Late_blight',
        'Potato___Late_blight',
        'Apple___Black_rot',
        'Grape___Black_rot',
    ],
    'bacterial_spot': [
        'Tomato___Bacterial_spot',
        'Pepper,_bell___Bacterial_spot',
        'Peach___Bacterial_spot',
        'Orange___Haunglongbing_(Citrus_greening)',
        'Grape___Esca_(Black_Measles)',
    ],
    'leaf_mold': [
        'Tomato___Leaf_Mold',
        'Tomato___Septoria_leaf_spot',
        'Tomato___Target_Spot',
        'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot',
        'Corn_(maize)___Northern_Leaf_Blight',
        'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)',
        'Apple___Cedar_apple_rust',
        'Cherry_(including_sour)___Powdery_mildew',
        'Squash___Powdery_mildew',
    ],
    'mosaic_virus': [
        'Tomato___Tomato_mosaic_virus',
        'Tomato___Tomato_Yellow_Leaf_Curl_Virus',
        'Tomato___Spider_mites Two-spotted_spider_mite',
        'Corn_(maize)___Common_rust_',
    ],
}

# ── Clear old dataset ─────────────────────────────────────────────────────────
print('Clearing old dataset...')
for split in ['train', 'valid', 'test']:
    split_path = DEST / split
    if split_path.exists():
        shutil.rmtree(split_path)
    split_path.mkdir(parents=True, exist_ok=True)

# ── Organize ──────────────────────────────────────────────────────────────────
print('='*55)
print('  CropNutrientAI - Full Dataset Organizer')
print('='*55)

total_copied = 0

for cls_name, source_folders in CLASS_MAP.items():
    images = []
    for folder_name in source_folders:
        folder = SOURCE / folder_name
        if folder.exists():
            for ext in ('*.jpg','*.JPG','*.jpeg','*.JPEG','*.png','*.PNG'):
                images.extend(folder.glob(ext))
        else:
            print(f'  Warning: Not found: {folder_name}')

    images = list(set(images))
    if not images:
        print(f'  ERROR: No images for: {cls_name}')
        continue

    random.shuffle(images)
    n         = len(images)
    train_end = int(n * 0.70)
    valid_end = train_end + int(n * 0.15)

    split_images = {
        'train': images[:train_end],
        'valid': images[train_end:valid_end],
        'test' : images[valid_end:]
    }

    for split, imgs in split_images.items():
        out_dir = DEST / split / cls_name
        out_dir.mkdir(parents=True, exist_ok=True)
        for img in imgs:
            shutil.copy(str(img), str(out_dir / img.name))
        print(f'  OK {split}/{cls_name}: {len(imgs)} images')
        total_copied += len(imgs)

print()
print(f'  Total images: {total_copied}')
print('='*55)
print('  Done! Now run training.ipynb in Colab')
print('='*55)