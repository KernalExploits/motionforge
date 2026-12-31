# Interactive components: recipe

Native dialog supplies modality and Escape behavior. The recipe wires opener/closer and restores focus. Use an existing controlled Radix Dialog when a React app already has it rather than mixing implementations.

## Example

[assets/dialog.mjs](../assets/dialog.mjs)

Use `<button id="open">Details</button><dialog id="detail" aria-labelledby="detail-title"><h2 id="detail-title">Details</h2><p>Content</p><button data-close autofocus>Close</button></dialog>`. Mount with the two elements after DOM load, dispose on unmount.

## Further reading
- [WAI Dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- [Radix accessibility](https://www.radix-ui.com/primitives/docs/overview/accessibility)
- [shadcn UI](https://ui.shadcn.com/docs)
