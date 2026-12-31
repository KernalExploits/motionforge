---
name: motionforge-three
description: "Create lightweight Three.js environments, 3D accents and decorative WebGL scenes with responsive rendering, fallback and explicit resource disposal. Use for meaningful 3D, not ordinary interface transitions."
license: MIT
---
# Three.js environments

1. Clarify the 3D purpose and fallback visual. Keep important content outside the canvas; use a poster or static CSS fallback.
2. Inspect installed Three version, WebGL support and asset licenses. Avoid large models and textures unless needed; set a DPR cap and camera fit.
3. Mount one renderer only when the container is measurable. Resize the renderer and camera together; pause rendering offscreen, on hidden tabs and under reduced motion (show a static frame).
4. Dispose owned materials, geometries, textures, renderer and listeners. Do not dispose shared cached assets you do not own.
5. Measure actual frame performance and handle renderer init/context failures without hiding the interface.

## Verify
- Resize viewport and verify no distortion or zero-height canvas.
- Disable WebGL or emulate reduced motion; fallback content persists.
- Mount/unmount repeatedly and inspect canvas/listener counts and GPU resource ownership.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
