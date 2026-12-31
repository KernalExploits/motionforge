---
name: motionforge-scrolltrigger
description: "Implement responsive ScrollTrigger reveals, scroll-linked progress, scrubbed storytelling and pinned sequences using GSAP. Use for scroll-driven animation; use native sticky/IntersectionObserver when sufficient."
license: MIT
---
# ScrollTrigger animation

1. Map story sections to semantic content in their correct reading order. Native scrolling and fallback must work first.
2. Register ScrollTrigger once through the imported GSAP instance. Use component-scoped targets and a responsive matchMedia block; avoid pinning on short or narrow screens.
3. Use function-based end positions when layout can change; refresh after actual layout changes rather than every frame. Keep pin wrappers independent from transformed children.
4. If a smooth scroll controller already exists, connect its update cycle according to that library. Do not add a second controller or proxy without need.
5. Clean up the scoped media context so triggers and pin spacers are removed on route exit; never kill triggers owned by other modules.

## Verify
- Scroll to the end with wheel, touch, PageDown and keyboard; content is reachable.
- Use reduced motion, resize and rotate; no pinned blank sections or overflow.
- Navigate away/remount; trigger count returns to baseline and progress still updates.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
