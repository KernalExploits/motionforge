# Architecture

MotionForge separates agent direction from production code. Loading the skill index must not require loading all examples or installing every frontend framework.

| Layer | Responsibility | Failure boundary |
|---|---|---|
| `skills/` | Portable Agent Skills instructions, examples and references | Agents opt in by description and inspect only needed files |
| `.claude-plugin/` | Native Claude plugin and Marketplace metadata | Plugin discovery is separate from direct skill installation |
| `bin/`, `lib/` | CLI and ownership-safe install/update/removal | Refuse modified or unowned paths; retain project config |
| `src/` | Injected GSAP + Lenis runtime | Caller controls lifecycle and optional peers |
| `components/` | Native DOM/CSS catalog and React wrapper | Every mount returns cleanup; no implicit global animation controller |
| `lib/audit.mjs` | Browser evidence and actionable warnings | Explicit target URL, observed metrics, no subjective numeric ranking |
| `docs-site/` | Interactive catalog website | Relative assets; deploy static `dist/site/` |
| `tests/`, `browser-tests/` | Node and Playwright fixtures | Repeatable test evidence and documented limits |

## Framework and motion choices

Start with semantic HTML and CSS. Add an animation library where a timeline, scroll orchestration or gesture complexity calls for it. Use one scroll controller per document. Keep WebGL optional and provide non-WebGL fallback; do not require animation for reading or navigation. In React/Next.js, create DOM effects inside a client component/effect and clean them on unmount. MotionForge does not bundle Three.js or Vanta; the corresponding skills describe integration and validation using user-selected dependencies.

The install manifest records files owned by the tool; existing content is not presumed replaceable. The package is copy-friendly and ESM. Audit and test dependencies run in Node rather than inside the client bundle.

## Test evidence

Unit tests validate pure behavior and the injected runtime. Browser tests exercise actual static components at selected widths and reduced-motion preferences. Browser quality heuristics measure observable phenomena but cannot certify all interactions, leaks, design originality or production performance. Device profiling, screen readers, appropriately scoped human evaluation and cross-browser testing remain necessary.
