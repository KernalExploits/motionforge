# MotionForge
An MIT-licensed starter toolkit for Claude Code frontend motion engineering.

## Install the Claude Code skill
From this repository, copy `skills/frontend-motion` into your project's `.claude/skills/` directory. Ask Claude Code to use the frontend-motion skill when implementing a website.

## Runtime
Install `gsap` and optionally `lenis` in your frontend project. Copy `src/index.js` into your project or install this repository as a local npm package.

```js
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { mountMotion } from './motionforge/src/index.js';
const cleanup = mountMotion({root: document.querySelector('main'), gsap, ScrollTrigger, Lenis});
// Call cleanup on component unmount.
```
Mark elements with `data-mf-reveal`. Content remains visible without JS. In React, call mountMotion inside an effect after mounting and return cleanup. Use Lenis only if the application has no existing smooth scroll controller.

## Tests
Run `npm test` with Node 20 or newer. Tests use injected mocks; browser integration and accessibility audits are not yet implemented.

## Roadmap
Add browser-tested examples, responsive visual regression, Motion and Three.js recipes, and accessibility/performance CI. Contributions should include reproducible tests and avoid unsupported performance claims.

Independent project; not affiliated with Anthropic.
