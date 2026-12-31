# Contributing

We welcome focused frontend recipes with an explicit developer problem, an original reusable implementation, and reproducible tests. Open an issue for substantial architectural or dependency changes.

## Workflow

1. Fork or branch from main. Use Node 22 or 24 and `npm ci` (Node 22.12+ is the minimum supported runtime).
2. Pick a smallest coherent change. Add tests for valid usage, cleanup and failure cases. Avoid installing animation libraries globally in a host application.
3. Run `npm run test:skills`, `npm test`, `npm run build`, `npx playwright install chromium` and `npm run test:browser`. `npm run audit:deps` reports registry advisories.
4. Include actual results, relevant screenshots and a note of untested platforms. For interactive changes, manually check keyboard, focus, contrast, mobile width, zoom and reduced-motion behavior.
5. Submit a PR following the template. Changes should respect the original license; authors retain attribution and grant the contribution under the repository MIT license.

New components should have a unique catalog identifier, clear public arguments, teardown semantics, a reduced-motion behavior and a browser fixture. New skills should provide a narrowly scoped trigger description, concrete recipe or executable example, validation steps, and primary-source links. Do not add libraries without documenting measurable benefit and license implications.
