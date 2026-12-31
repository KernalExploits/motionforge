---
name: motionforge-lenis
description: "Integrate optional Lenis smooth scrolling with anchors, nested scroll regions and GSAP ticks. Use only when a user requests smooth scrolling or a design needs it; preserve native scroll on reduced motion."
license: MIT
---
# Lenis smooth scrolling

1. Inspect the existing app for smooth scroll, GSAP ticker and route restoration; choose exactly one owner for root scrolling.
2. Prefer normal wheel/touch/keyboard behavior. Enable Lenis only after evidence the motion benefits the experience. Mark scrollable dialogs and nested panes with data-lenis-prevent where needed.
3. Create one instance per root and a single RAF source. With GSAP, convert ticker seconds to milliseconds and call ScrollTrigger.update on Lenis scroll.
4. Enable anchors only if compatible with existing router/history; maintain focus and deep links. Apply the installed Lenis version’s CSS.
5. Respect live reduced-motion preference changes, cancel RAF/remove listeners and destroy the controller on unmount.

## Verify
- Test wheel, touch, keyboard, anchor links and nested scrollable dialog.
- Toggle reduced motion; native scrolling remains usable.
- Verify exactly one running ticker and cleanup on remount.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
