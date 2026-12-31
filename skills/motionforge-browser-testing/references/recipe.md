# Browser testing: recipe

Copy this test as a small self-contained fixture to verify your browser-test setup. It opens a native disclosure using keyboard and runs axe. Extend the tests to actual product navigation and dynamic states rather than replacing real tests with the fixture.

## Example

[assets/interaction.spec.mjs](../assets/interaction.spec.mjs)

Install @playwright/test and @axe-core/playwright and browser binaries in your target project if not already installed. Copy to its test directory and run `npx playwright test interaction.spec.mjs`.

## Further reading
- [Playwright best practices](https://playwright.dev/docs/best-practices)
- [Playwright accessibility](https://playwright.dev/docs/accessibility-testing)
