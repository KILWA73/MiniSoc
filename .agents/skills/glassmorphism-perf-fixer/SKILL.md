---
name: glassmorphism-perf-fixer
description: |
  Optimizes heavy CSS techniques like backdrop-filter, shadows, and opacity  layers to ensure 60fps scrolling. Trigger with "my UI is laggy when scrolling",  "optimize this CSS", or "help me build a smooth glass UI".
---

> Load "references/css-compositor-rules.md" before proceeding.



# Glassmorphism & Visual CSS Optimizer

## Workflow
1. **Hardware Acceleration Check:** Ensure moving/animated glass elements use `transform: translateZ(0)` or `will-change: transform`.
2. **Filter Reduction:** Do not stack multiple elements with `backdrop-filter`. Consolidate blurring.
3. **Layer Promotion:** Ensure the browser promotes the blurred element to its own composite layer.
4. **Alternative Fallbacks:** Implement `@supports (backdrop-filter: blur())` fallbacks with standard opacity for older/cheaper devices.