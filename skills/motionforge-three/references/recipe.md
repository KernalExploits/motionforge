# Three.js environments: recipe

The example is an original torus scene. Render the first frame even under reduced motion; later frames only if the element is intersecting and the document is visible. A pre-existing DOM fallback is never removed.

## Example

[assets/torus-scene.mjs](../assets/torus-scene.mjs)

Install Three.js in the consumer. Create a sized container (e.g. 280px height) with an ordinary fallback visual; import * as THREE and mount `mountTorus(container, THREE)` on the client. Cleanup on unmount.

## Further reading
- [Three.js cleanup manual](https://threejs.org/manual/#en/cleanup)
- [WebGLRenderer docs](https://threejs.org/docs/#api/en/renderers/WebGLRenderer)
