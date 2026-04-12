---
name: image-editing
description: |
  Use this skill for any task that involves manipulating, processing, resizing, converting, cropping, or annotating image files programmatically. Triggers: "resize this image", "crop to square", "convert to PNG", "add a watermark", "compress this photo", "rotate 90 degrees", "convert to grayscale", "annotate with text", "make a thumbnail", "batch process these images", "remove the background", "adjust brightness/contrast". Works with .jpg, .jpeg, .png, .webp, .gif, .bmp, .tiff. Uses Pillow (PIL) as the primary library. Do NOT use for vector graphics (SVG), video files, or generating new images from text prompts (use the generate_image tool for that).
---

> Load "references/pillow-reference.md" before proceeding.



# Image Editing

## Quick Reference — Pillow (PIL)

| Task | Function |
|---|---|
| Open image | `Image.open(path)` |
| Resize | `img.resize((w, h), Image.Resampling.LANCZOS)` |
| Crop | `img.crop((left, top, right, bottom))` |
| Rotate | `img.rotate(90, expand=True)` |
| Grayscale | `img.convert('L')` |
| Save as new format | `img.convert('RGB').save('out.jpg', quality=90)` |
| Adjust brightness | `ImageEnhance.Brightness(img).enhance(1.5)` |
| Add text | `ImageDraw.Draw(img).text((x, y), "text", fill="white")` |
| Thumbnail (in-place) | `img.thumbnail((200, 200))` |



## Setup

```bash
pip install Pillow --break-system-packages -q
```



## Common Operations

### Resize (Exact Dimensions)

```python
from PIL import Image

img = Image.open("/mnt/user-data/uploads/photo.jpg")
original_size = img.size
resized = img.resize((800, 600), Image.Resampling.LANCZOS)

out_path = "/mnt/user-data/outputs/photo_800x600.jpg"
resized.save(out_path, quality=90)
print(f"Resized: {original_size} -> {resized.size}")
```

### Crop to Square (Center Crop)

```python
from PIL import Image

img = Image.open("/mnt/user-data/uploads/photo.jpg")
w, h = img.size
side = min(w, h)
left = (w - side) // 2
top = (h - side) // 2

cropped = img.crop((left, top, left + side, top + side))
out_path = "/mnt/user-data/outputs/photo_square.jpg"
cropped.save(out_path, quality=90)
print(f"Cropped to square: {side}x{side}")
```

### Convert Format

```python
from PIL import Image

# PNG to JPG (requires converting RGBA to RGB first to drop alpha channel)
img = Image.open("/mnt/user-data/uploads/image.png")
if img.mode in ('RGBA', 'LA') or (img.mode == 'P' and 'transparency' in img.info):
    img = img.convert('RGB')
img.save("/mnt/user-data/outputs/image.jpg", quality=90)

# JPG to WEBP (better compression)
img = Image.open("/mnt/user-data/uploads/image.jpg")
img.save("/mnt/user-data/outputs/image.webp", lossless=False, quality=80)
```

### Add Watermark / Text Annotation

```python
from PIL import Image, ImageDraw, ImageFont
import os

img = Image.open("/mnt/user-data/uploads/photo.jpg").convert("RGBA")
txt_layer = Image.new("RGBA", img.size, (255, 255, 255, 0))
draw = ImageDraw.Draw(txt_layer)

text = "© 2026 INTERNAL ONLY"

# ⚠️ IMPORTANT: Use a real TTF font — ImageFont.load_default() renders at 8px (unreadable).
# Try system fonts in order, fall back to default only as last resort.
_FONT_PATHS = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",  # Linux
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",  # Linux alt
    "C:/Windows/Fonts/arialbd.ttf",   # Windows
    "C:/Windows/Fonts/arial.ttf",      # Windows fallback
    "/System/Library/Fonts/Helvetica.ttc",  # macOS
]
font = None
for _fp in _FONT_PATHS:
    if os.path.exists(_fp):
        font = ImageFont.truetype(_fp, 36)
        break
if font is None:
    font = ImageFont.load_default()  # last resort

draw.text((20, 20), text, fill=(255, 255, 255, 180), font=font)

watermarked = Image.alpha_composite(img, txt_layer)
out_path = "/mnt/user-data/outputs/photo_watermarked.png"
watermarked.save(out_path)
```

### Batch Resize / Thumbnail Directory

```python
import os
from PIL import Image
from pathlib import Path

in_dir = Path("/mnt/user-data/uploads/")
out_dir = Path("/mnt/user-data/outputs/thumbnails/")
out_dir.mkdir(parents=True, exist_ok=True)

target_size = (400, 400) # thumbnail max bounds
count = 0

for path in in_dir.glob("*.*"):
    if path.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp', '.gif'):
        try:
            img = Image.open(path)
            # thumbnail() modifies in-place and preserves aspect ratio
            img.thumbnail(target_size, Image.Resampling.LANCZOS)
            
            out_path = out_dir / f"thumb_{path.name}"
            # Ensure we don't save RGBA as JPEG
            if out_path.suffix.lower() in ('.jpg', '.jpeg') and img.mode != 'RGB':
                img = img.convert('RGB')
            
            img.save(out_path)
            count += 1
        except Exception as e:
            print(f"Failed to process {path.name}: {e}")

print(f"Batch processed {count} images.")
```

### Brightness / Contrast Adjustment

```python
from PIL import Image, ImageEnhance

img = Image.open("/mnt/user-data/uploads/photo.jpg")

# Brightness: 1.0 = original, <1.0 = darker, >1.0 = brighter
brighter = ImageEnhance.Brightness(img).enhance(1.4)

# Contrast: 1.0 = original, <1.0 = flatter, >1.0 = punchier
higher_contrast = ImageEnhance.Contrast(brighter).enhance(1.2)

higher_contrast.save("/mnt/user-data/outputs/photo_adjusted.jpg", quality=90)
print("Saved adjusted image.")
```

### Background Removal

> ⚠️ **Capability note:** True background removal (person cutout, transparent PNG) requires the
> `rembg` library (`pip install rembg`). If it is unavailable in the current environment:
> - For **simple/solid backgrounds**: use color-based masking with `ImageFilter` and `getbbox()`.
> - For **complex scenes**: ask the user to provide an image with a green/white screen background.
>
> Example with `rembg` installed:
> ```python
> from rembg import remove
> from PIL import Image
>
> with open("/mnt/user-data/uploads/photo.jpg", "rb") as f:
>     result = remove(f.read())
> with open("/mnt/user-data/outputs/photo_nobg.png", "wb") as out:
>     out.write(result)
> ```



## Output Rules

- **ALWAYS** save output images to the `/mnt/user-data/outputs/` directory.
- **NEVER** overwrite the original uploaded file.
- **ALWAYS** call the `present_files` tool on your saved output so the user can download it.
- When finishing, report the original size, new size, and output path.