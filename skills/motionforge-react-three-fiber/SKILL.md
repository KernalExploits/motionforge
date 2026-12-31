---
name: motionforge-react-three-fiber
description: "Build client-side React Three Fiber scenes with Canvas, scene composition, frame hooks and resource ownership. Use when an existing React/Next.js app needs real 3D rendering."
license: MIT
---
# React Three Fiber

1. Check React, Three.js and Fiber peer versions; do not force a dependency conflict. Keep the canvas in a client component.
2. Place useful labels/actions in accessible DOM outside Canvas; provide a static fallback and reserve layout dimensions.
3. Use useFrame inside Canvas and mutate owned refs rather than React state each frame. For static scenes prefer on-demand rendering and invalidate only when needed.
4. Cap DPR and test a simple scene first. Keep owned geometry/material lifecycle declarative; dispose imperative resources only when owned.
5. When reduced motion is enabled use a static image or static frame; pause hidden/offscreen rendering. For Next.js avoid server access to window and lazy-load WebGL modules if necessary.

## Verify
- Run the example in the target React build and verify Canvas mounts only on client.
- Reduced motion, WebGL fallback and browser resizing leave content accessible.
- Navigate away/remount; check no leaked animation loop and measure rendering cost.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
