---
name: motionforge-production-deployment
description: "Prepare a real frontend build and safe deployment to static hosting, GitHub Pages or framework-specific hosting. Use for release readiness, build verification and deployment configuration; publishing needs user authorization."
license: MIT
---
# Production deployment

1. Identify framework, hosting runtime, base path, routing strategy and required secrets. Do not expose server environment variables in client bundles.
2. Use declared Node versions and lockfiles; run clean install, tests, production build and dependency audit. Distinguish known issues and skipped checks.
3. Verify build output through the actual preview server, test route refresh/deep links and relative assets under the target URL prefix. Configure fallback or static routes to match the host.
4. Check CSP, allowed origins, source maps, cache policies, and rollback/deployment strategy. Keep credentials outside repository and never publish private artifacts.
5. Publish only under authorized scope; verify CI/deploy status and the live URL after publishing. Do not claim a deployment before confirmation.

## Verify
- Run the declared production build and preview its emitted output, not just dev mode.
- Verify static asset paths, route refresh, no expected secrets, and actual browser tests.
- Record deployment URL and verified status, or clearly state external blockers.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
