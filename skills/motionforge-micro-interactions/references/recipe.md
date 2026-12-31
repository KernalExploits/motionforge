# Micro-interactions: recipe

The example performs a genuine local state toggle, with native keyboard activation. Its small scale animation only runs when motion is allowed; the semantic pressed state is independent.

## Example

[assets/toggle-feedback.mjs](../assets/toggle-feedback.mjs)

Use `<button type="button" aria-pressed="false">Favorite</button>` with an actual toggle style keyed to aria-pressed. Call `mountToggle(button,{onChange: next=>{ /* update real app state */ }})`; persist remotely only if required, with corresponding pending/error states.

## Further reading
- [WAI button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/)
- [Motion accessibility](https://motion.dev/docs/react-accessibility)
