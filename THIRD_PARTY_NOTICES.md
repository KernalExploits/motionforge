# Third-party software and license notes

MotionForge's original code, docs and examples use MIT. Dependencies are installed separately from npm and are not relicensed. Inspect the exact dependency versions in `package-lock.json` and their installed `LICENSE` files before distributing any bundled build. The static documentation site uses original HTML/CSS/JS; no copied imagery or proprietary fonts are included.

| Integration or dependency | Upstream source / license location |
|---|---|
| GSAP | https://gsap.com/licensing/ (custom GSAP license; check redistribution terms) |
| Lenis | https://github.com/darkroomengineering/lenis/blob/main/LICENSE (MIT) |
| Motion | https://github.com/motiondivision/motion/blob/main/LICENSE.md (MIT) |
| Three.js | https://github.com/mrdoob/three.js/blob/dev/LICENSE (MIT) |
| React Three Fiber | https://github.com/pmndrs/react-three-fiber/blob/master/LICENSE (MIT) |
| Vanta.js | https://github.com/tengbao/vanta/blob/master/LICENSE (MIT) |
| React | https://github.com/facebook/react/blob/main/LICENSE (MIT) |
| Tailwind CSS | https://github.com/tailwindlabs/tailwindcss/blob/main/LICENSE (MIT) |
| shadcn/ui | https://github.com/shadcn-ui/ui/blob/main/LICENSE.md (MIT; preserve relevant copied-code notices) |
| Radix UI | https://github.com/radix-ui/primitives/blob/main/LICENSE (MIT) |
| esbuild (development only) | https://github.com/evanw/esbuild/blob/main/LICENSE.md (MIT) |
| Playwright | https://github.com/microsoft/playwright/blob/main/LICENSE (Apache-2.0) |
| axe-core | https://github.com/dequelabs/axe-core/blob/develop/LICENSE (MPL-2.0); adapter's own license separately applies |
| pngjs | https://github.com/pngjs/pngjs/blob/master/LICENSE (MIT) |
| pixelmatch | https://github.com/mapbox/pixelmatch/blob/main/LICENSE (ISC) |
| Lighthouse (optional external tool) | https://github.com/GoogleChrome/lighthouse/blob/main/LICENSE (Apache-2.0) |

The listed integrations may appear as recipes rather than bundled runtime dependencies. Check upstream licensing before copying examples, plugins, templates or product imagery. Browser binaries are not shipped in the source archive.
