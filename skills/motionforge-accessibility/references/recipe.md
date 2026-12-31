# Accessibility: recipe

A native required email field provides browser validation and accessible semantics. This recipe combines validity APIs with a text error associated by aria-describedby; it never submits invalid data. Supply a real onSubmit handler.

## Example

[assets/form-validation.mjs](../assets/form-validation.mjs)

Use `<form><label for="email">Email</label><input id="email" type="email" required><p id="email-error" data-error role="status"></p><button>Continue</button></form>`. Mount the recipe with a real callback. Submit invalid and valid values using keyboard.

## Further reading
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [WAI ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/)
- [Playwright accessibility tests](https://playwright.dev/docs/accessibility-testing)
