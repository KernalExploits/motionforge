# Motion orchestration recipe

The original starter runtime is included locally as [mount-motion.mjs](../assets/mount-motion.mjs), also available in the main MotionForge runtime. It injects GSAP, optional ScrollTrigger and optional Lenis, so the consuming app chooses its installed versions.

In a project that uses GSAP, import the runtime and call it in browser lifecycle:

```js
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mountMotion } from './mount-motion.mjs';
const cleanup = mountMotion({ root: document.querySelector('main'), gsap, ScrollTrigger });
```

Use normal visible HTML with data-mf-reveal. Add Lenis only when the application has no other scroll owner; import its CSS if enabled. Return cleanup on unmount. The runtime follows reduced-motion media-query changes unless the caller explicitly provides a reduced flag.

## References
- [GSAP context](https://gsap.com/docs/v3/GSAP/gsap.context/)
- [Motion React accessibility](https://motion.dev/docs/react-accessibility)
- [Lenis](https://github.com/darkroomengineering/lenis)
