# Design systems: recipe

Example token system has semantic variables for each theme, not universal brand colors. Adopt these names or map them to existing tokens. In Tailwind v4 use @theme inline only if creating utilities from these semantic CSS variables; in v3 extend the project configuration instead.

## Example

[assets/tokens.html](../assets/tokens.html)

Open directly with light and dark preference; inspect the enabled and disabled state, and use keyboard activation. Use semantic token values in your existing project rather than copying this theme blindly.

## Further reading
- [Tailwind theme variables](https://tailwindcss.com/docs/theme)
- [shadcn theming](https://ui.shadcn.com/docs/theming)
- [Radix primitives](https://www.radix-ui.com/primitives/docs/overview/introduction)
