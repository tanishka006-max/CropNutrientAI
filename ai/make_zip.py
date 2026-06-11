import zipfile, os, re

dataset_path = r'D:\CropNutrientAI\ai\training\dataset'
output_zip = r'D:\CropNutrientAI\ai\dataset_clean.zip'

if os.path.exists(output_zip):
    os.remove(output_zip)

count = 0
with zipfile.ZipFile(output_zip, 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, dirs, files in os.walk(dataset_path):
        for file in files:
            file_path = os.path.join(root, file)
            arcname = os.path.relpath(file_path, os.path.dirname(dataset_path))
            arcname = arcname.replace('\\', '/')
            # Har part ke andar se extra spaces hatao
            parts = arcname.split('/')
            clean_parts = []
            for p in parts:
                # Multiple spaces ko single space karo, phir strip karo
                p = re.sub(r'\s+', ' ', p).strip()
                # Extension ke pehle space hatao: "file .jpg" -> "file.jpg"
                p = re.sub(r'\s+\.', '.', p)
                clean_parts.append(p)
            arcname_clean = '/'.join(clean_parts)
            zf.write(file_path, arcname_clean)
            count += 1

print(f'Done: {count} files zipped')
print('Zip ready:', output_zip)