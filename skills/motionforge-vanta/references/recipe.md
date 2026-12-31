# Vanta.js backgrounds: recipe

Vanta effects accept an element and optionally an injected THREE object. The integration below receives the effect constructor as an argument (so compatible versions are chosen in the application) and keeps the fallback class intact. The layer must have a non-zero height.

## Example

[assets/background.mjs](../assets/background.mjs)

In a client-only module import a compatible Three version and the requested Vanta effect, e.g. `import WAVES from "vanta/dist/vanta.waves.min.js"` per its installed package. Give an empty layer an explicit background color, position and size. Invoke `mountVantaBackground(layer, WAVES, THREE)` and dispose on unmount.

## Further reading
- [Vanta repository and usage](https://github.com/tengbao/vanta)
