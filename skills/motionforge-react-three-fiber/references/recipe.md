# React Three Fiber: recipe

The example offers a non-animated scene by default and a live preference toggle from the OS. The canvas is decorative and has a sibling fallback. React versions and Fiber versions must match documented peer requirements.

## Example

[assets/Scene.jsx](../assets/Scene.jsx)

Install compatible versions of react, react-dom, three and @react-three/fiber in a consumer project. Render `<Scene />`. For Next App Router use this as a client component; if the framework requires disabling SSR for the canvas module, use a dynamic import inside a client wrapper.

## Further reading
- [Fiber getting started](https://r3f.docs.pmnd.rs/getting-started/installation)
- [Fiber hooks](https://r3f.docs.pmnd.rs/api/hooks)
- [Fiber performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance)
