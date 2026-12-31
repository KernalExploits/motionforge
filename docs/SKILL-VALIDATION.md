# Standalone skill verification

MotionForge supports Node.js 22.12+ and keeps frontend engine installs in the consuming project. Each of the 21 skill folders ships with its own MIT notice, portable metadata, an on-demand recipe, and executable source examples. The original frontend-motion skill remains available alongside the 20 specialized skills.

## Core verification

From the repository root, after installing the locked dependencies:

```sh
npm run test:skills
node --test tests/skills.test.js
npm run build
npx playwright test browser-tests/skill-examples.spec.mjs
```

Install the Playwright Chromium release for your system (see installation guide), or set the MOTIONFORGE_CHROMIUM_EXECUTABLE environment variable to an already-installed compatible executable.

Core tests cover metadata, license and local references, syntax checking, manifest version and source, static deployment asset validation, real browser layouts and axe checks, keyboard changes, scoped GSAP, ScrollTrigger cleanup, Lenis preference changes, real observer output, live form validation, and native dialog behavior.

## Standalone Playwright fixtures

The two standalone Playwright recipes have their own portable config for validating fixture mechanics. This creates baselines outside the source tree by default, and does not overwrite the app's visual tests.

```sh
npx playwright test --config=scripts/playwright.recipes.config.mjs --update-snapshots
npx playwright test --config=scripts/playwright.recipes.config.mjs
```

Review the generated screenshot baselines before the comparison. The first command intentionally generates baselines; never add update-snapshots to a normal CI validation job. Set MOTIONFORGE_RECIPE_STATE to a private directory you control, and MOTIONFORGE_TEST_URL only when you want the visual recipe to target a stable authorized test page instead of its built-in HTML fixture.

## Optional graphics engine integration

The Vanta recipe requires a compatible Three version, while the modern React Three Fiber example has different peer dependencies. Do not install both graphics stacks in an ordinary application just to use MotionForge. To validate all optional graphics recipes separately, create a scratch directory outside the repository and use separate npm prefixes as below (substitute a directory appropriate for your OS):

```sh
npm install --prefix ./mf-optional --ignore-scripts --no-audit --no-save three@0.134.0 vanta@0.5.24
npm install --prefix ./mf-optional/r3f --ignore-scripts --no-audit --no-save three@0.180.0 @react-three/fiber@9.8.2 react@19.3.1 react-dom@19.3.1 esbuild@0.28.2 motion@15.0.4
node scripts/verify-optional-skills.mjs ./mf-optional
```

Run from the repository root, but resolve mf-optional to your actual scratch directory outside it (absolute paths are supported). These are the isolated test-fixture versions, not broad compatibility guarantees or mandatory MotionForge dependencies. The script requires a Chromium browser and bundles the JSX examples in a temporary fixture directory, which it deletes afterward. It exercises actual rendering through the locally available WebGL path, cleanup and reduced-motion behavior, the explicit Three renderer-initialization fallback, and the real Motion React view switch. A software WebGL implementation may be used to test functionality; it is not evidence of physical GPU performance. The script reports fallback separately when WebGL2 is unavailable.

## Verification run, 2026-12-31

- Validated 21 skill directories and plugin manifest using the repository validator.
- Three Node tests passed: metadata and local references (including module syntax), plugin/marketplace source and version, and positive/negative static asset checks.
- Fourteen Chromium integration cases: initially 12 passed; fixed a missing main landmark and changed the performance fixture to generate an actual queued long task. Both failed cases then passed on retest.
- Standalone browser-testing and visual-regression fixtures: 4 passed on baseline generation and 4 passed without snapshot updates.
- Optional engine check with the versions above passed: Three rendered a real canvas, disposed it and handled an injected renderer failure; Vanta Waves rendered a real canvas and removed it on reduced motion; the actual bundled Motion React view changed; React Three Fiber rendered a real Canvas. No uncaught browser page errors were recorded.
- Browser diagnostic against the local editorial HTML example returned no findings and measured a viewport and document width of 390 CSS pixels.
- No real Claude Code executable was available for a live plugin-discovery run. These checks validate the official metadata layout and the runnable examples, not agent model behavior or human visual preference. No physical GPU/mobile-device benchmark is claimed.
