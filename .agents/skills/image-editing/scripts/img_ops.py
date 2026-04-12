#!/usr/bin/env python3
"""
Image Operations CLI — Resize, crop, convert, and filter images.

Usage:
  python scripts/img_ops.py <path> --resize 800 600
  python scripts/img_ops.py <path> --crop-square
  python scripts/img_ops.py <path> --convert png
  python scripts/img_ops.py <path> --watermark "CONFIDENTIAL"
  python scripts/img_ops.py <path> --brightness 1.5

Outputs to /mnt/user-data/outputs/
"""
import sys
import argparse
from pathlib import Path

try:
    from PIL import Image, ImageDraw, ImageFont, ImageEnhance  # type: ignore
except ImportError:
    print("Install Pillow: pip install Pillow --break-system-packages -q")
    sys.exit(1)


def process_image(args):
    path = Path(args.path)
    if not path.exists():
        print(f"File not found: {path}")
        sys.exit(1)

    try:
        img = Image.open(path)
        original_size = img.size
        print(f"Loaded: {path.name} | Size: {original_size} | Mode: {img.mode}")
    except Exception as e:
        print(f"Failed to open image: {e}")
        sys.exit(1)

    out_dir = Path("/mnt/user-data/outputs")
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / path.name

    # 1. Resize
    if args.resize:
        w, h = args.resize
        img = img.resize((w, h), Image.Resampling.LANCZOS)
        out_path = out_dir / f"{path.stem}_{w}x{h}{path.suffix}"
        print(f"Resized: {original_size} -> {img.size}")

    # 2. Crop to Square
    elif args.crop_square:
        w, h = img.size
        side = min(w, h)
        left = (w - side) // 2
        top = (h - side) // 2
        img = img.crop((left, top, left + side, top + side))
        out_path = out_dir / f"{path.stem}_sq{path.suffix}"
        print(f"Cropped to square: {side}x{side}")

    # 3. Brightness / Contrast
    if args.brightness:
        img = ImageEnhance.Brightness(img).enhance(args.brightness)
        out_path = out_dir / f"{path.stem}_br{path.suffix}"
        print(f"Adjusted brightness: x{args.brightness}")
    if args.contrast:
        img = ImageEnhance.Contrast(img).enhance(args.contrast)
        out_path = out_dir / f"{path.stem}_ct{path.suffix}"
        print(f"Adjusted contrast: x{args.contrast}")

    # 4. Watermark
    if args.watermark:
        if img.mode != 'RGBA':
            img = img.convert('RGBA')
        txt_layer = Image.new("RGBA", img.size, (255, 255, 255, 0))
        draw = ImageDraw.Draw(txt_layer)
        # Using default font and basic positioning (top-left + padding)
        draw.text((20, 20), args.watermark, fill=(255, 255, 255, 180))
        img = Image.alpha_composite(img, txt_layer)
        out_path = out_dir / f"{path.stem}_wm.png"
        print(f"Added watermark: '{args.watermark}'")

    # 5. Format Conversion
    if args.convert:
        fmt = args.convert.lower()
        if fmt.startswith('.'):
            fmt = fmt[1:]
        
        # Handle alpha channel when saving as JPEG
        if fmt in ('jpg', 'jpeg') and img.mode in ('RGBA', 'LA', 'P'):
            img = img.convert('RGB')
            
        out_path = out_dir / f"{path.stem}.{fmt}"
        print(f"Converting to: {fmt.upper()}")

    # Format-specific save arguments
    save_kwargs = {}
    if out_path.suffix.lower() in ('.jpg', '.jpeg'):
        save_kwargs['quality'] = 90
        if img.mode != 'RGB':
            img = img.convert('RGB')
    elif out_path.suffix.lower() == '.webp':
        save_kwargs['quality'] = 80

    try:
        img.save(out_path, **save_kwargs)
        print(f"Saved: {out_path}")
        print("Call present_files on this path to share it.")
    except Exception as e:
        print(f"Failed to save image: {e}")
        sys.exit(1)


def main():
    parser = argparse.ArgumentParser(description="Image Operations CLI")
    parser.add_argument("path", help="Path to input image")
    parser.add_argument("--resize", nargs=2, type=int, metavar=("W", "H"), help="Resize to exact W H")
    parser.add_argument("--crop-square", action="store_true", help="Center crop to a square")
    parser.add_argument("--convert", help="Convert to format (e.g., png, jpg, webp)")
    parser.add_argument("--watermark", help="Add text watermark to top-left")
    parser.add_argument("--brightness", type=float, help="Brightness factor (1.0 = original, 1.5 = +50%)")
    parser.add_argument("--contrast", type=float, help="Contrast factor (1.0 = original, 1.5 = +50%)")

    args = parser.parse_args()
    process_image(args)


if __name__ == "__main__":
    main()
