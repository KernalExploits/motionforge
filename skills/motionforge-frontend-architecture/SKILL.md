---
name: motionforge-frontend-architecture
description: "Design or refactor frontend architecture for React, Next.js or vanilla apps, including routes, server/client boundaries, data ownership, and dependency selection. Use when starting a frontend project or changing major structure; not for isolated CSS edits."
license: MIT
---
# Frontend architecture

1. Inspect package.json, lockfile, existing routes, deployment target, build and tests. Keep the existing framework unless a concrete requirement justifies migration.
2. Draw the smallest route tree, shared layouts, ownership of data and interaction state, error/loading/empty states, and module boundaries.
3. Keep data access separate from visual rendering; put browser-only code behind lifecycle boundaries. Prefer server rendering when applicable and hydrate only interactive islands.
4. Choose dependencies from actual needs: CSS/native first, then one animation engine when sequencing or gestures warrant it. Use existing primitives before adding a new UI kit.
5. Record one decision note with alternatives, tradeoffs, and validation commands. Implement a thin end-to-end slice before breadth.

## Verify
- Build and run an actual route; refresh a deep link and use browser back/forward.
- Exercise loading, success, empty and error states. Mount/unmount twice without duplicate listeners.
- Check the initial client bundle and avoid browser globals in server components.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
