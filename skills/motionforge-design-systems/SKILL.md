---
name: motionforge-design-systems
description: "Define and evolve a frontend design system with semantic tokens, component variants, themes, and typography/spacing rules. Use for consistent multi-page interfaces, Tailwind, shadcn/ui or CSS variable theming."
license: MIT
---
# Design systems

1. Inventory existing tokens and components before changing. Separate primitive values from semantic roles (surface, text, border, action).
2. Choose typography and spacing scale from real content and maintain contrast across themes. Avoid using accent as the sole state signal.
3. Install shadcn/Radix only where it fits the project; treat source-owned primitives as existing code, not a reason to rewrite the app. Inspect Tailwind version before adopting v4 @theme.
4. Document component APIs, variants, usage, focus/disabled/loading states and accessibility responsibilities. Prefer composing a small system to repeating class strings.
5. Audit real UI for token drift and visually inspect multiple themes and responsive widths.

## Verify
- Verify contrast in light/dark themes and forced colors where applicable.
- Ensure components share semantic roles without unnecessary same-radius or identical surfaces.
- Build and inspect every affected page; ensure styling remains functional without JS.

For integration details and an executable example, read [the implementation recipe](references/recipe.md). Do not load the other recipes unless needed.
