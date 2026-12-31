---
name: motionforge-typography
description: "Implement readable kinetic typography, word/line reveals and heading animations without harming screen-reader output, international text or layouts. Use for text-specific animation."
license: MIT
---
# Typography animation

1. Choose a role for the text animation (focus, hierarchy, directional reveal) and preserve the textual meaning in baseline HTML.
2. Avoid splitting arbitrary markup or injecting innerHTML. If splitting is justified, segment plain text and preserve one accessible source; do not modify interactive links inside the text.
3. Keep animation progressive and short; use opacity/transform, avoid forcing temporary widths or splitting on UTF-16 units.
4. On resize/fonts ready, verify text wraps without clipping. For multi-line scripts or complex shaping, prefer a block reveal.
5. Cancel animations and restore owned state on teardown; reduced motion should display the final text immediately.

## Verify
- Use screen-reader inspection: heading appears once with its original text.
- Check long text, non-Latin text, narrow screens and reduced motion.
- Unmount/remount; original text is intact and no active animations remain.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
