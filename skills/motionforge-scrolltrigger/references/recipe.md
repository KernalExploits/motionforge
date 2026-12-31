# ScrollTrigger animation: recipe

This recipe maps scroll progress to a decorative progress line using scaleX. The chapter's content remains ordinary DOM, avoids pinning and remains fully visible on reduced motion. Provide a progress element with aria-hidden=true and a left transform origin.

## Example

[assets/chapter-progress.mjs](../assets/chapter-progress.mjs)

Import GSAP and ScrollTrigger in your bundler. Add an `article data-chapter` containing a normal heading, paragraphs and `<div data-progress-line aria-hidden="true"></div>` with a visible 4px background bar. Mount the recipe, scroll, call its cleanup.

## Further reading
- [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
- [ScrollTrigger refresh](https://gsap.com/docs/v3/Plugins/ScrollTrigger/static.refresh()/)
