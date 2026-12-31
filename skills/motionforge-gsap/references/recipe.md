# GSAP animation: recipe

For an entrance sequence use matchMedia rather than a static preference check, so preference changes revert the motion. Copy the recipe into a client module. A GSAP context owns the target selectors; the caller owns the disposer.

## Example

[assets/entrance.mjs](../assets/entrance.mjs)

In a consuming project install GSAP using its official npm installation instructions. Import `gsap` and the module. Add `data-entrance` to normal visible content; invoke `mountEntrance(root, gsap)` in browser lifecycle and return the cleanup.

## Further reading
- [GSAP matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia/)
- [GSAP context](https://gsap.com/docs/v3/GSAP/gsap.context/)
- [GSAP React](https://gsap.com/resources/React/)
