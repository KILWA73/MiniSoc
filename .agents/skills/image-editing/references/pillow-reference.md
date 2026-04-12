# Pillow (PIL) Quick Reference

Core image manipulation reference for the `image-editing` skill.

## Modes

| Mode | Meaning | Use Case |
|---|---|---|
| `1` | 1-bit pixels, black and white | Fax, bitmaps |
| `L` | 8-bit pixels, black and white | Grayscale conversion |
| `RGB` | 3x8-bit pixels, true color | Standard JPG/WebP |
| `RGBA` | 4x8-bit pixels, true color with transparency mask | Standard PNG / Compositing |
| `CMYK` | 4x8-bit pixels, color separation | Print (rare for web) |

*Always convert `RGBA` or `P` (palette with transparency) to `RGB` before saving as JPEG, or it will crash.*
```python
if img.mode in ('RGBA', 'LA') or (img.mode == 'P' and 'transparency' in img.info):
    img = img.convert('RGB')
```

---

## Resize vs Thumbnail

**`img.resize((w, h))`**
- Returns a *new* image.
- Forces exact dimensions, warping the image if the aspect ratio doesn't match.

**`img.thumbnail((max_w, max_h))`**
- Modifies the image *in-place*.
- Preserves aspect ratio — the image will fit *within* the bounding box, not stretch to fill it.
- Useful for batch processing folders.

---

## Supported Formats

| Format | Read Support | Write Support | Notes |
|---|---|---|---|
| `JPEG` | Yes | Yes | Does not support alpha channel (`RGBA`) |
| `PNG` | Yes | Yes | Supports alpha channel (`RGBA`) |
| `WEBP` | Yes | Yes | Smaller file size; supports alpha |
| `GIF` | Yes | Yes | Animations require iterating over frames |
| `BMP` | Yes | Yes | Uncompressed |
| `TIFF` | Yes | Yes | Multi-page documents possible |
| `ICO` | Yes | Yes | Windows icons |

---

## Image Enhancements

Requires `from PIL import ImageEnhance`.

All enhancers use `.enhance(factor)`:
- `factor = 1.0` (Original)
- `factor = 0.0` (Black / solid gray / no color)
- `factor = 1.5` (+50% increase)

Available enhancers:
- `ImageEnhance.Brightness(img)`
- `ImageEnhance.Color(img)` (Saturation)
- `ImageEnhance.Contrast(img)`
- `ImageEnhance.Sharpness(img)`

---

## Alpha Compositing (Watermarks / Overlays)

Do not use `img.paste()` for text or transparent overlays, as it ignores the alpha channel of the pasted image by default. Use `Image.alpha_composite` instead.

```python
# Both images MUST be exactly the same size and both MUST be RGBA
base = img.convert('RGBA')
overlay = Image.new('RGBA', base.size, (255, 255, 255, 0))

# ... draw on overlay here ...

# Combine
final = Image.alpha_composite(base, overlay)
```
