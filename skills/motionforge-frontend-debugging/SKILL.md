---
name: motionforge-frontend-debugging
description: "Reproduce and diagnose frontend rendering, hydration, animation, interaction, network and browser console failures. Use when an existing UI has bugs or unexpected behavior."
license: MIT
---
# Frontend debugging

1. Reproduce the actual symptom with a precise URL/build, viewport, browser, input sequence, expected and observed behavior. Preserve the existing working parts.
2. Inspect console exceptions, relevant network statuses, DOM state, computed style and timing. Distinguish application errors from optional third-party failures.
3. Make a minimal hypothesis and change one causal variable; do not disable security features or obscure errors to make a test pass.
4. For motion bugs inspect duplicate RAF/ticker registrations, leaked listeners, pin spacers, hydration and layout changes. Remove only the resources owned by the component.
5. Add a regression test for the original symptom and verify neighboring workflows before reporting.

## Verify
- Capture evidence that the original repro fails before fix when possible.
- Re-run the same repro after fix and include actual observed results.
- Check console, navigation and related tests. Keep personal URLs/console data private.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
