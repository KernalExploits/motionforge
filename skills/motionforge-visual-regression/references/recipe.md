# Visual regression testing: recipe

The Playwright example uses deterministic fixture HTML. To test your app, replace setContent with a local test URL and set expected stable data. The test takes three viewports with reduced motion, waits fonts and compares a screenshot.

## Example

[assets/visual.spec.mjs](../assets/visual.spec.mjs)

Copy to the consumer Playwright test directory. Install @playwright/test and its Chromium browser if required. Run `npx playwright test visual.spec.mjs --update-snapshots` once to establish an intentional baseline, inspect it, then `npx playwright test visual.spec.mjs`. Set MOTIONFORGE_TEST_URL to a local stable page if testing the real app.

## Further reading
- [Playwright screenshot comparison](https://playwright.dev/docs/test-snapshots)
- [Playwright emulation](https://playwright.dev/docs/emulation)
