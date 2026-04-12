---
name: 3d-scene-orchestration
description: |
  Integrate Three.js or React Three Fiber for immersive, hardware-accelerated 3D  features. Trigger with "add a 3D model", "setup React Three Fiber", or "build a  3D product viewer".
---

> Load "templates/r3f-canvas-setup.js" before proceeding.



# 3D Scene Orchestrator

## Workflow
1. **Canvas Setup:** Wrap the application in an `<Canvas>` component correctly, ensuring pixel-ratio handles high DPI screens.
2. **Lighting & Camera:** Automatically scaffold standard ambient, directional lights, and OrbitControls.
3. **Asset Loading:** Implement `useGLTF` with Suspense to prevent blocking the UI while the geometry loads.
4. **Performance:** Warn user about polygon counts and ensure materials are precompiled.