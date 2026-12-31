# Production deployment: recipe

The static checker validates relative or prefix-root local script and stylesheet references from the output index page. External, data and fragment URLs are ignored; route links are not assets. It is a limited smoke check, not a replacement for browser testing.

## Example

[assets/verify-static.mjs](../assets/verify-static.mjs)

Copy the script into the target repo. Run after a static build, e.g. `node verify-static.mjs dist /project/` for a GitHub Pages project prefix, or `node verify-static.mjs dist /` for a root site. Then run the real preview and browser tests.

## Further reading
- [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Vite static deploy](https://vite.dev/guide/static-deploy.html)
- [Next.js deployment](https://nextjs.org/docs/app/getting-started/deploying)
