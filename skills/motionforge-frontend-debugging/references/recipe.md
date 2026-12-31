# Frontend debugging: recipe

The local browser diagnostic uses Playwright to gather page errors, console errors, failed requests and HTTP errors. It prints origins/pathnames only (query strings removed); inspect results locally and do not paste sensitive paths or messages into public issue trackers without review.

## Example

[assets/browser-diagnostic.mjs](../assets/browser-diagnostic.mjs)

Install the Playwright package and Chromium, copy the script into an authorized test project, start the site locally and run `node browser-diagnostic.mjs http://localhost:4173`. HTTP and console failures are diagnostic; uncaught page errors and viewport overflow produce nonzero exit.

## Further reading
- [Playwright debugging](https://playwright.dev/docs/debug)
- [Playwright network](https://playwright.dev/docs/network)
- [Chrome DevTools](https://developer.chrome.com/docs/devtools)
