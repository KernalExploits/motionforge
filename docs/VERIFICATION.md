# MotionForge 0.2.0 verification record

Run date: 2026-12-31. This is local engineering evidence, not a production certification or proof of open-source adoption.

## Environment

- Linux x86_64, Node 24.24.0, npm 11.21.3.
- Playwright 1.66.1, axe adapter 4.14.1, React 19.3.1, GSAP 3.15.1, Lenis 1.3.32.
- Playwright's managed Chromium download returned HTTP 403 in this lab. Actual headless Chromium 158.0.8127.0 was installed from the upstream `@sparticuz/chromium` npm package in a separate temporary tooling directory. The test runner's opt-in `MOTIONFORGE_CHROMIUM_EXECUTABLE` path override was used. No browser binary or test tooling dependency is bundled into the library or static demo. CI uses Playwright's managed browser installation.

## Executed checks

| Check | Actual result |
|---|---|
| Clean `npm ci` from a separate source copy | Passed, 14 packages installed locally; lockfile reproducible on this host |
| `npm run test:skills` | 21 skill directories + plugin manifest validated |
| `npm test` | 27 passed, 0 failed; includes 13 CLI cases, 5 starter runtime cases, 4 quality-engine cases, 2 React/catalog cases, 3 skill checks |
| `npm run build` | Passed, static documentation under `dist/site/` |
| Package `npm pack` and isolated consumer install | Passed; CLI version 0.2.0, 21 skills installed to each of Claude and Codex, doctor verified ownership, import found 48 components, removal left zero managed skill documents |
| `npm audit --audit-level=high --json` | 0 reported vulnerabilities in this lockfile at run time (39 entries including platform-specific optional variants); advisory data is not a guarantee of future safety |
| Browser test suite | 26 passing scenarios on the final build across two successful runs: all-state Axe rerun 1/1 (56.9 s), remaining scenarios 25/25 (26.1 s); initial combined run 25/26 exposed the corrected word-stagger contrast issue |
| Quality-engine browser fixture | 1 passed, 0 failed in a real Chromium fixture; deliberate overflow, browser error, inaccessible button and screenshot differences detected, explicit interaction and baseline flow validated |
| Standalone Playwright recipe fixture tests | 4/4 baseline generation, 4/4 comparison |
| Optional graphics integration | Actual Three, Vanta, R3F and Motion integration tested; see SKILL-VALIDATION.md for isolated dependency versions and results |
| CLI website audit on default docs screen | Completed on 390×844, 768×1024, 1440×900; zero reported axe violations, browser errors and horizontal overflow; long-task warnings (1, 1, 2) observed; no composite performance score |
| Visual inspection | Viewed rendered 1440px Chromium screenshot; editorial hierarchy, technical diagram and title text inspected; outbound-link glyph updated to avoid missing-glyph box |

Development checks exposed a missing landmark, performance-fixture timing issue, native checkbox assertion mismatch, and an optional script unintentionally picked up by Node's auto-discovery. All were corrected and targeted tests were rerun. The final combined browser run also revealed transient contrast loss during word staggering; word motion now uses transforms only, and the docs copy-button text contrast was corrected. The docs site was rebuilt after a copyable-code-snippet edit. Measured lab long tasks remain review warnings, not claims of no stutter.

## Coverage and limits

- 48 distinct components, 144 desktop/mobile/reduced-motion mounts and cleanup checks, with focused navigation, modal, keyboard, interaction, image safety, clipboard, loading and progress tests. Automated axe checks cover only the rules and states selected in tests, not full WCAG conformance.
- React actual hydration/unmount and GSAP/ScrollTrigger/Lenis integration exercised, via Playwright. Next.js App Router compatibility is based on the client wrapper and SSR tests; an actual Next.js app was not installed and tested.
- Optional graphics tested locally with software WebGL, not physical GPU performance. Manual screen-reader tests, physical mobile device, load testing, WebKit/Firefox, and native Windows/macOS execution were not performed here.
- The public repository, hosted workflow, release, and deployed site must be separately verified after publication. Local success cannot prove those remote results. No logged-in Claude Code plugin discovery or agent model behavior test was executed.
- Lighthouse is documented as complementary tooling; this run used the actual bounded Chromium quality engine and axe audit, not a Lighthouse score. Heap/DOM samples are triage indicators, not certified memory-leak absence.
- No npm registry publication, Anthropic affiliation or eligibility implied.
