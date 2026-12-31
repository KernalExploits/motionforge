---
name: motionforge-gsap
description: "Build GSAP timelines, entrance sequences and lifecycle-safe animation in React or vanilla JavaScript. Use when sequencing tweens, reversible motion, stagger or complex animation is required; choose CSS for simple transitions."
license: MIT
---
# GSAP animation

1. Check existing GSAP version and imports. Install only if needed; verify license and avoid vendoring the library.
2. Define start/end states and timeline beats. Keep baseline DOM visible without script; animate only transform/opacity unless profiling justifies an alternative.
3. Use a scoped gsap.context or matchMedia; use the framework lifecycle for mount/unmount. In React use useGSAP when present or a scoped layout effect; do not reference DOM at module initialization.
4. Respect changes to prefers-reduced-motion and restore inline styles on cleanup. Run only the animations created for this component, not global teardown.
5. Measure real frames, fix flashing on hydration and never delay the main task for a decorative entrance.

## Verify
- Run the timeline with and without reduced motion; content is readable in both.
- Mount, unmount and remount; scope must not affect neighboring views.
- Profile slow devices and avoid visible paint/layout churn.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
