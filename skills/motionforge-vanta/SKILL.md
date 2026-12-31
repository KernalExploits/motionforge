---
name: motionforge-vanta
description: "Integrate a Vanta.js background such as Waves, Fog or Birds with an existing page, WebGL fallback and teardown. Use when specifically requested or a decorative 3D background is justified."
license: MIT
---
# Vanta.js backgrounds

1. Verify effect dependency and compatible Three version from the installed Vanta docs. Do not assume the newest Three version works with an older effect.
2. Use one dedicated background layer with a CSS fallback; leave copy, controls and focus styles in a separate foreground layer. Test contrast against all frames.
3. Use a dynamic client-only import if SSR is enabled. Do not instantiate browser effects during server render.
4. Avoid effect on reduced motion, hidden pages or offscreen sections. Destroy it on preference/visibility change and component unmount; avoid duplicate canvases.
5. Set a conservative effect complexity and disable unnecessary pointer/touch/gyro input.

## Verify
- Disable WebGL and toggle reduced motion: CSS fallback remains.
- Navigate/remount, inspect that stale canvases are removed.
- Inspect readability, keyboard focus, and GPU cost on realistic devices.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
