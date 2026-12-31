---
name: motionforge-performance
description: "Measure and improve frontend performance including Core Web Vitals, animation costs, hydration, images, dependency and GPU budgets. Use when a site is slow or performance verification is requested."
license: MIT
---
# Performance optimization

1. Record a reproducible baseline: URL and build, viewport, device/throttling, network conditions, browser version and cache state. Distinguish lab metrics from field data.
2. Measure resource bytes, long tasks, layout shifts and animation frame timing; use Lighthouse and browser traces when available. Do not infer an INP or Lighthouse score from unrelated values.
3. Optimize largest measurable causes first: image dimensions and loading priority, script splitting, hydration, layout changes, expensive effects. Use transform/opacity and one rendering loop.
4. Use preloading only for known critical resources; avoid needless font/asset duplication and avoid lazy-loading the LCP hero.
5. Rerun equivalent measurement after changes and report actual numbers with limitations.

## Verify
- Record at least one real before/after measurement on the same setup.
- Inspect long-task/layout-shift sources and check that functionality still works.
- State when Lighthouse, actual device, memory or field metrics were unavailable.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
