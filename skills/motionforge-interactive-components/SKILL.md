---
name: motionforge-interactive-components
description: "Build accessible menus, dialogs, tabs, accordions, disclosures and other interactive widgets. Use for component behavior, not pure visual styling; choose native elements or existing Radix/shadcn primitives first."
license: MIT
---
# Interactive components

1. Identify the appropriate interaction pattern and choose semantic HTML (details, dialog, buttons) or existing headless primitive. Do not hand-roll focus management when a tested library is present.
2. Specify state ownership, accessible names, keyboard interactions, focus placement/restoration, disabled and loading states.
3. Ensure unique IDs and labels when multiple instances appear. Avoid global selectors or adding handlers per render.
4. Integrate existing design tokens and responsive layouts. Keep animation ornamental and respect reduced motion.
5. Validate real user flows using roles/names and keyboard, not only snapshots.

## Verify
- Open and close using keyboard and pointer; escape and focus restoration work.
- Run axe, inspect the named region, and operate two instances independently.
- Mount/unmount repeatedly and ensure no stale event handlers or overlays.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
