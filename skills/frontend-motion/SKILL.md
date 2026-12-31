---
name: frontend-motion
description: Implement and review accessible, responsive frontend motion with GSAP, Lenis, Motion and Three.js. Use for website design and animation tasks.
---
# Frontend motion
Inspect the existing framework, dependencies and design before editing. Preserve working functionality. Establish typography, spacing, color and responsive breakpoints before animation. Use CSS for simple transitions, GSAP for sequenced timelines and scroll triggers, Motion for React layout transitions, and Three.js only when 3D materially helps. Never install all engines by default. Use one scroll controller. Scope GSAP contexts to component roots and revert on unmount. Respect prefers-reduced-motion, keep content visible without JavaScript, avoid scroll hijacking and preserve keyboard navigation. Prefer transform and opacity; avoid layout animation in scroll loops. Test at 360, 768 and 1440 CSS pixels, check overflow, keyboard focus, console errors and reduced motion. Run existing build and tests. Report actual results and untested behavior. Never fabricate performance measurements.
