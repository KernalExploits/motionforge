# Typography animation: recipe

This recipe animates an existing plain-text heading as a whole. It intentionally avoids duplicating words or mangling grapheme clusters. Use a separate visual word layer only when a brief requires it.

## Example

[assets/heading-reveal.mjs](../assets/heading-reveal.mjs)

Use an actual `<h1>` or `<h2>` with real text. Import the module, call `animateHeading(element)` once on mount, call cleanup on unmount. No third-party dependencies.

## Further reading
- [Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API)
- [Reduced motion media query](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
