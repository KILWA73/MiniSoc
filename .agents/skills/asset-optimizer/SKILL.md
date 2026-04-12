---
name: asset-optimizer
description: |
  Automatic conversion of assets to next-gen formats (WebP/AVIF) and minification of payloads. Trigger when the user asks to "optimize images", "convert to webp",  "minify my assets", or "reduce page weight".
---

# Asset Optimizer

## Workflow
1. **Format Conversion:** Use libraries like `sharp` (Node.js) or `Pillow` (Python) to convert PNG/JPG to WebP or AVIF.
2. **Lossless/Lossy Compression:** Apply appropriate compression levels to maintain visual quality while drastically reducing file size.
3. **Minification:** Automatically minify CSS and JS files by removing whitespace, comments, and shortened variable names where safe.
4. **SVG Cleanup:** Use `svgo` to strip unnecessary metadata from SVG icons.
5. **Output Format:** Provide the optimized asset or the terminal command (e.g., `ffmpeg`, `imagemagick`) to perform the batch transformation.