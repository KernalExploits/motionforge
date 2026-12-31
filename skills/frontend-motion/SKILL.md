---
name: frontend-motion
description: Coordinate a multi-part frontend motion implementation across animation, scrolling and 3D techniques. Use when several motion problems must be planned together; use a specialized MotionForge skill for a single technique.
license: MIT
---
# Frontend motion orchestration

1. Inspect the project stack, motion dependencies, current design and target user flow. Preserve existing behavior and avoid installing every engine.
2. Choose the smallest technique: CSS for feedback, GSAP for sequenced timelines and ScrollTrigger for linked scrolling, Motion for React presence/layout, optional Lenis only for justified smoothing, Three or R3F for meaningful 3D.
3. Agree which component owns each lifecycle, and give each one a cleanup. Keep content visible without JS, one scroll controller, and accessible controls in the DOM.
4. Establish static design and motion preferences before adding decorative effects. Avoid delays or scroll interception around critical actions.
5. Use the relevant standalone MotionForge skill if installed, rather than loading the whole collection. The bundled recipe contains the original starter motion runtime.

## Verify
- Test reduced motion, keyboard, narrow and desktop viewports.
- Scroll, navigate away, remount and inspect for duplicate tickers, listeners, pin spacers and canvases.
- Run the actual build and relevant browser tests. Report observed results and untested behavior.

Read [the implementation recipe](references/recipe.md) for the original scoped GSAP/Lenis runtime.
