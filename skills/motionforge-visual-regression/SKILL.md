---
name: motionforge-visual-regression
description: "Set up reproducible Playwright screenshot baselines and review visual differences across viewport sizes and reduced motion. Use when a UI redesign or visual change needs regression protection."
license: MIT
---
# Visual regression testing

1. Identify stable views and representative data. Disable or deterministically settle animations and wait for fonts; mask only known dynamic or private content.
2. Use fixed viewport, browser version, font files, platform and deterministic data for baseline generation. Never treat Linux screenshots as pixel-identical to all platforms.
3. Create screenshot tests and approve baseline changes only after inspecting actual screenshots. Do not automatically update snapshots after a failure.
4. Use tight tolerances based on observed rendering variability, not a broad bypass. Keep screenshots separate from behavioral assertions.
5. Record differences with dimensions and trace; identify intentional changes and real regressions.

## Verify
- Generate baseline once, review it and commit only intended snapshots.
- Run a second comparison without updating snapshots.
- Introduce a small intentional fixture change to prove the comparator catches it, then restore.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
