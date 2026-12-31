---
name: motionforge-responsive-design
description: "Create or fix responsive layouts, mobile navigation, content reflow, container queries and responsive typography. Use for viewport overflow, touch layout or cross-device design issues."
license: MIT
---
# Responsive design

1. Identify actual content constraints and interaction priorities; choose breakpoints based on content rather than arbitrary device model labels.
2. Build fluid layouts with minmax(0,1fr), flexible spacing, clamp typography and responsive media. Reserve image dimensions and avoid fixed viewport heights unless justified.
3. Use container queries for reusable components when supported; keep readable default rules and no fixed-width text boxes.
4. Validate long strings, zoom, landscape orientation, touch targets, scrollable overlays and reduced motion. Do not hide critical information simply to fit.
5. Inspect screenshots at minimum, intermediate and desktop widths; fix real overflow root causes rather than global overflow hidden.

## Verify
- Verify no horizontal page overflow at 320, 360, 768 and 1440 CSS px.
- Zoom/text enlargement and long words remain usable.
- Touch and keyboard interactions remain reachable; avoid pointer-only layouts.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
