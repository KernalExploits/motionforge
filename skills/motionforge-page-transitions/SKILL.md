---
name: motionforge-page-transitions
description: "Implement accessible route or view transitions using the View Transition API, Motion or the existing router. Use when changing pages, modal routes or shared-layout states; not for ordinary button styles."
license: MIT
---
# Page transitions

1. Inspect the router, framework and navigation semantics. Never replace history, network loading or accessibility behavior with decorative state.
2. Prefer feature-detected native View Transitions when compatible, or the existing framework/Motion API for route transitions. Avoid wrapping every navigation in a second router.
3. Update data and UI through the owning route; handle loading/error immediately. Animate old/new presentation without blocking focus or navigation.
4. Respect reduced motion and fast repeated navigation; skip interrupted animations and do not drop the new state.
5. Move focus to the new page heading when appropriate, update document title, preserve back/forward and deep links.

## Verify
- Test navigation with mouse, keyboard, back/forward and refresh.
- Disable View Transitions or enable reduced motion; new view still renders.
- Verify focus/title and rapid consecutive navigations; no stranded overlay.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
