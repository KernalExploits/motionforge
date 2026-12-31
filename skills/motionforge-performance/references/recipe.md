# Performance optimization: recipe

This observer samples supported browser performance entry types and reports raw entries. It is not a Core Web Vitals implementation: CLS needs session-window aggregation, and INP needs interaction grouping. Use the web-vitals library or Lighthouse for those metrics.

## Example

[assets/observe-performance.mjs](../assets/observe-performance.mjs)

In an actual browser page import and invoke `observePerformance(console.log)` temporarily during profiling, interact and record emitted entries; dispose after measurement. Do not expose raw resource URLs as telemetry without consent. Run Lighthouse from DevTools or its documented CLI for dedicated lab testing.

## Further reading
- [Core Web Vitals](https://web.dev/articles/vitals)
- [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview)
- [web-vitals library](https://github.com/GoogleChrome/web-vitals)
