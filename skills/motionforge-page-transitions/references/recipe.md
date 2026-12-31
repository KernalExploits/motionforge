# Page transitions: recipe

The example implements a local same-document transition around an injected synchronous rendering function. It returns a promise resolving after the DOM update; it is not a full router. In React/Next prefer the supported route API and account for async rendering instead of manually replacing React's DOM.

## Example

[assets/view-transition.mjs](../assets/view-transition.mjs)

Copy into your app; call `await updateView(() => renderNewView(), () => document.querySelector("main h1"))`. Set `tabindex="-1"` on the heading before focusing. Keep a CSS reduced-motion fallback for any transition styles.

## Further reading
- [View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API)
- [Motion accessibility](https://motion.dev/docs/react-accessibility)

## React Motion alternative

For a client-rendered application already using Motion, use [MotionView.jsx](../assets/MotionView.jsx) with a stable key tied to the current controlled view. It keeps routing outside the component and calls the parent's optional onExitComplete hook. Install the compatible `motion` and React packages in the consuming app. Render <MotionView viewKey={selected}><ViewContent /></MotionView>; place route navigation and persistent controls outside the exiting panel. The parent still owns destination focus, title, loading data and error handling. Do not nest a second transition controller around this component.
