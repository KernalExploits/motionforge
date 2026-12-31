---
name: motionforge-accessibility
description: "Improve or audit accessibility: keyboard, semantic HTML, names, focus, contrast, forms and reduced-motion behavior. Use for WCAG-oriented fixes and accessible component implementation."
license: MIT
---
# Accessibility

1. Identify applicable WCAG target; start with semantic HTML and native controls. Fix landmarks, headings, labels, alternate descriptions and interactive names.
2. Test keyboard flow, focus visibility/restoration, zoom, reflow and screen-reader semantics. Avoid tabindex greater than zero and positive ARIA overrides for native controls.
3. Announce meaningful state changes, form errors and loading appropriately. Check actual contrast with tools and real states, not guessed colors.
4. Run automated axe checks and interpret results; manually test what automation cannot establish (reading order, usability and alternatives). Never promise complete compliance from a scan.
5. Respect prefers-reduced-motion, avoid essential hover-only controls and preserve important content without animation.

## Verify
- Run axe and record violations with impacted selectors; fix high-impact issues first.
- Keyboard-only test a real flow, including errors. Inspect accessible names and focus order.
- Verify contrast, reflow at 320 CSS px and reduced-motion behavior; identify untested AT/browser combinations.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
