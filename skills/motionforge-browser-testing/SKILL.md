---
name: motionforge-browser-testing
description: "Implement and run browser-level functional tests with Playwright, accessibility scans, responsive viewports, and failure diagnostics. Use for end-to-end validation of interactive frontend flows."
license: MIT
---
# Browser testing

1. Identify critical real user paths and expected outcomes. Test with deterministic fixtures or a known test environment; never mutate production accounts or send real transactions.
2. Use Playwright user-facing roles/labels and web-first assertions. Avoid arbitrary waits, brittle selectors and changing the test merely to pass a defect.
3. Test keyboard, pointer/touch, error paths and reduced motion. Capture console exceptions and failing network requests relevant to the flow.
4. Run axe on the visible state and after opening dynamic elements; manually inspect issues that automation cannot detect.
5. Report actual browser/version, viewport, assertions and failures; keep traces/screenshots for debugging where safe.

## Verify
- A real flow changes state and expected output appears.
- Run mobile and desktop; check overflow, focus and console errors.
- Record any skipped browsers or external integrations; do not claim device coverage from desktop emulation.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
