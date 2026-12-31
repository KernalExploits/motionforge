# Measured quality checks

MotionForge reports evidence and suggested fixes, not a synthetic design score. `ok` is false if any error-severity check fails; warnings and advisories do not fail the audit.

```sh
# Run in the project root; source-only (no browser claims)
motionforge audit
# Install Chromium locally, then start your app in a separate terminal
npx playwright install chromium
motionforge audit http://localhost:3000
```

The browser audit uses clean, headless Chromium contexts at 390×844, 768×1024 and 1440×900. It scans WCAG A/AA axe rules, browser errors and failed requests, missing page-local fragment targets, broken loaded images, page overflow, bounded full/reduced-motion frame cadence, layout-shift session-window measurements and long-task observations. Each viewport produces a separate result. Missing browser dependencies or an inaccessible URL are errors, not skipped success. To use an explicitly installed Chromium binary instead of Playwright's managed executable, set `MOTIONFORGE_CHROMIUM_EXECUTABLE` to its absolute path; for a JavaScript invocation use `executablePath`.

## JavaScript API

```js
import {runAudit} from 'motionforge/audit';
const report = await runAudit({
  cwd: process.cwd(), url: 'http://localhost:3000',
  outputDir: '.motionforge/audit/current',
  baselineDir: '.motionforge/audit/baseline',
  // Set true only to intentionally write a reviewed baseline:
  updateBaseline: false,
  observeMs: 1000, // 250–5000 ms per reduced/full-motion sample
  dependencyBudget: 25,
  assetBudgetBytes: 5_000_000,
  maxVisualDiffRatio: 0.01,
  interactionCycles: 3,
  // A complete open/close lifecycle, only on a controlled test site:
  interactions: [
    {selector:'#open', action:'click', expect:{selector:'#menu', visible:true}},
    {selector:'#close', action:'click', expect:{selector:'#menu', visible:false}}
  ]
});
console.log(JSON.stringify(report, null, 2));
if (!report.ok) process.exitCode = 1;
```

Optional `viewports` is an array of `{ name, width, height }` objects. The name becomes a screenshot basename and must be alphanumeric/hyphenated. Optional interaction actions are `click`, `focus` and `press` (provide `key`); assertion options are `visible`, `text` (substring), and `attribute: {name,value}`. Interactions are off by default: the audit never blindly clicks arbitrary buttons or submits forms. Only loopback URLs are allowed for explicit interactions by default; `allowRemoteInteractions: true` is an explicit opt-in intended for authorized remote test environments, not production user flows. Cycles are capped at ten. The API records DOM-node counts and available JS heap samples after each cycle as triage evidence, not proof of a leak.

Screenshots are optional. Without `baselineDir`, `outputDir` captures current viewport snapshots. With a baseline directory, color-difference pixel comparisons use pixelmatch with a threshold of 0.1 and a default allowable changed-pixel ratio of 1%; mismatched dimensions fail. Missing baselines produce a warning, never an automatic baseline. Only `updateBaseline: true` writes/replaces the baseline explicitly. Keep output and baseline directories separate. Use the same browser, fonts, OS and viewport in CI; inspect diffs manually before any baseline update. For larger product-specific scenarios use Playwright Test's snapshot assertions.

Source inspection reads a bounded number of project files (excluding common build/cache folders for source heuristics), counts direct production dependencies, detects possible overlapping animation packages, counts selected CSS patterns, and calculates uncompressed sizes of recognized assets in dist/build/out when present. Budgets are defaults to adjust to the project. Style findings are advisory signals for human review; gradients, blur and other conventions are not intrinsically bad or proof of an AI-generated design. `transition: all` is a review warning. No score is awarded for low counts.

## What this audit cannot establish

- WCAG conformance: manually test keyboard flows, focus order, screen readers, color and cognitive accessibility.
- Real-user Core Web Vitals, user latency, or device FPS: capture production field metrics and representative-device traces. Layout shifts observed during this run are only a bounded lab sample; frame timing is rAF cadence, not a device benchmark. Resource transfer size can be zero for cached/cross-origin resources.
- Memory-leak absence: repeat actual mount/unmount workflows and inspect retained objects using browser memory tools. DOM/heap growth is a signal, not a diagnosis.
- Generic or excellent design: this requires human review of typography, contrast, composition, hierarchy, content and fit to the product.
- Exhaustive interactions: write explicit expectation-based probes and Playwright E2E flows for states beyond the audited route.

References: [Playwright accessibility testing](https://playwright.dev/docs/accessibility-testing), [Playwright page events](https://playwright.dev/docs/api/class-page), [Playwright visual regression](https://playwright.dev/docs/test-snapshots), [MDN performance data](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Performance_data), [MDN PerformanceObserver](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceObserver), [CLS definition and session windows](https://web.dev/articles/cls).
