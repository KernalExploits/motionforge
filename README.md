# MotionForge

Portable frontend engineering skills, accessible interaction primitives, and browser evidence for better agent-built websites.

**Build with taste. Animate with intent. Ship with evidence.** MotionForge is an independent MIT-licensed toolkit for Claude Code and Agent Skills-compatible coding agents. It combines short, task-specific guidance with executable examples, a native component catalog, and measurable browser diagnostics. No API key, telemetry, subscription, or bundled commercial design assets are required.

## Get started

Requirements: Node.js 22.12+, npm, and an existing project directory. Use a source checkout or the release source archive. An npm registry publication is **not** assumed.

```sh
git clone https://github.com/KernalExploits/motionforge.git
cd motionforge
npm ci
npm run test:skills
npm pack
```

Inside the target frontend project, install the generated local archive:

```sh
npm install --save-dev /path/to/motionforge/motionforge-0.2.0.tgz
npx motionforge init
npx motionforge install
npx motionforge doctor
```

The CLI does not overwrite unmanaged skills or user configuration. See [CLI commands](docs/CLI.md) and [installation options](docs/INSTALLATION.md). For Claude Code, project skills live under `.claude/skills/` and user skills under `~/.claude/skills/`. The repository includes plugin metadata for native plugin discovery. Compatible agents can use the portable `skills/` directories directly.

### Native Claude Code plugin (alternative)

With Claude Code installed, from the extracted checkout run:

```sh
claude plugin marketplace add ./
claude plugin install motionforge@motionforge-toolkit
```

Once the release is available remotely, use `claude plugin marketplace add KernalExploits/motionforge` instead of the local path. Restart or reload the plugin session as directed by Claude Code. Skills are namespaced by the plugin. Avoid installing both standalone and plugin copies unless you intentionally want both. See [official plugin installation](https://code.claude.com/docs/en/plugins/install). The manifest is validated structurally; a logged-in Claude Code session has not been exercised in this development environment.

## Explore and test

```sh
npm run build
npm run serve
# Visit http://127.0.0.1:4173
npx playwright install chromium
npm run test:browser
npm run audit:deps
```

The docs website is generated in `dist/site`, deployable under a static host subpath. The **Quality Engine** runs real browser checks; warnings are actionable observations, not fabricated design scores. Automated tests do not substitute for manual accessibility testing or actual device/network profiling.

## Toolkit

- [Agent skills](skills/) ([standalone verification](docs/SKILL-VALIDATION.md)): architecture, UI/UX, GSAP, ScrollTrigger, Lenis, Three.js, R3F, Vanta backgrounds, typography, page transitions, micro-interactions, interactive components, responsive design, design systems, accessibility, performance, visual regression, browser testing, debugging, and production deployment. The starter `frontend-motion` skill remains as an entry point.
- [Component catalog](docs/COMPONENTS.md): reusable vanilla DOM/CSS interactions, with a React wrapper compatible with Next.js client components. Components expose teardown and use responsive, reduced-motion-aware behavior.
- [Quality diagnostics](docs/QUALITY.md): browser errors, a11y, overflow, layout movement, runtime metrics, dependency and design heuristics, and visual comparisons.
- [Research and trade-offs](docs/RESEARCH.md): linked primary sources, dependency guidance, and limitations.
- [Architecture](docs/ARCHITECTURE.md), [API](docs/API.md), and [actual verification record](docs/VERIFICATION.md).

### Existing GSAP/Lenis runtime

Import `mountMotion` to animate elements marked `data-mf-reveal`. Optional peers are injected so you choose compatible versions; leave content visible without JavaScript. Pass an already-running `lenis` instance when the host app has one. Do not create competing scroll loops.

```js
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { mountMotion } from 'motionforge';

const cleanup = mountMotion({ root: document.querySelector('main'), gsap, ScrollTrigger, Lenis });
// Invoke when the route/root is removed or the host unmounts.
// cleanup();
```

### Quality gates

```sh
npm run check
npm run audit:deps
npx motionforge audit http://127.0.0.1:4173
```

Review findings before merging. Browser automation covers the selected Chromium viewports and local fixtures; it cannot certify every device, assistive technology, rendering backend or subjective design quality.

## Contribute

See [CONTRIBUTING](CONTRIBUTING.md), [CODE OF CONDUCT](CODE_OF_CONDUCT.md), [SECURITY](SECURITY.md) and [CHANGELOG](CHANGELOG.md). MotionForge is not affiliated with Anthropic or endorsed by the maintainers of the listed frameworks. Third-party software retains its original licensing; see [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES.md).
