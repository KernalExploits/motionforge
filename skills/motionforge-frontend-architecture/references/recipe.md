# Frontend architecture: recipe

A DOM-based view can use a cleanup function as a framework-neutral contract. A route owns its abort controller, so stale requests cannot overwrite a newer navigation. The example expects a supplied fetch function that returns an array of strings. Use React's state/Effect or Next.js server data fetching instead when already available; never duplicate routing in an existing framework.

## Example

[assets/async-list.mjs](../assets/async-list.mjs)

Copy the module into a browser project and call `mountAsyncList(document.querySelector("#results"), async ({signal}) => { const res = await fetch("/items.json", { signal }); if (!res.ok) throw new Error("Network"); return res.json(); })`. Supply a real local JSON array such as `["First","Second"]` at the route; call the returned disposer when unmounting.

## Further reading
- [React Effects](https://react.dev/learn/synchronizing-with-effects)
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
