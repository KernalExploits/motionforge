# Lenis smooth scrolling: recipe

Use this standalone module only where the application does not have a smooth scroll owner. If there is a GSAP ticker, inject it; otherwise use requestAnimationFrame. It returns a cleanup closure and enables native scrolling after the preference changes.

## Example

[assets/smooth-scroll.mjs](../assets/smooth-scroll.mjs)

Install Lenis in the consuming project. Import `lenis/dist/lenis.css`, import Lenis, and invoke `mountSmoothScroll({Lenis})` on the browser after mount. Optionally pass the existing GSAP and ScrollTrigger instances. Unmount with the returned function.

## Further reading
- [Lenis setup and CSS](https://github.com/darkroomengineering/lenis)
