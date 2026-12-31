# Component catalog

MotionForge components use browser-native HTML, CSS, Web Animations, Canvas and event handlers. They are reusable functional interaction patterns, not screenshots. The component catalog has no external runtime dependency. The optional React adapter uses React 18+ hooks. The GSAP, Lenis, Three.js and Motion integration examples live in the individual skills, so projects only add those dependencies when required.

## Usage

Install from a checkout or package archive in your project. Make a host element:

```html
<div id="portfolio"></div>
```

In a bundler entry:

```js
import { catalog, categories, mountComponent } from 'motionforge/components';
import 'motionforge/components/styles.css';

const cleanup = mountComponent('filter-cards', document.querySelector('#portfolio'), {
  entries: [
    { name: 'Editorial project', category: 'Type' },
    { name: 'Studio site', category: 'Layout' },
  ],
  onAction(event) {
    if (event.action === 'select') console.log(event.value);
  }
});

// Before route change, options update or host removal:
// cleanup();
```

For a project without a bundler, copy the whole `components/` folder to your static assets and use a relative module import plus stylesheet link. No CDN connection is needed. The programmatic API requires a DOM environment; importing the catalog alone is safe on the server.

```js
import { mountComponent } from './components/index.mjs';
mountComponent('line-reveal', document.querySelector('#portfolio'), {
  title: 'Explore the work.\nMake it intentional.'
});
```

## React and Next.js App Router

Import the scoped CSS once in your app entry (or root layout in Next.js). A Client Component wrapper mounts the vanilla implementation in an effect and releases it when the component unmounts or changes. A stable options object preserves internal state between parent renders.

```jsx
'use client';
import { useMemo } from 'react';
import { MotionForgeComponent } from 'motionforge/components/react';

export default function Work() {
  const options = useMemo(() => ({
    title: 'Form follows purpose.',
    cta: 'Explore projects',
    onAction: event => {
      if (event.action === 'explore') window.location.assign('/projects');
    }
  }), []);
  return <MotionForgeComponent id="split-hero" options={options} />;
}
```

The adapter deliberately does not server-render the inner DOM: it renders an empty host on the server and mounts on the client. Use semantic server-rendered content for your main heading, important copy or SEO-critical content, rather than relying on the client component alone. The vanilla components are not React-controlled form inputs; integrate their event callbacks or use native React state as appropriate.

## API contract

- `catalog`: read-only array of `{ id, name, description, category }` descriptors, without executing component code.
- `categories`: read-only array of distinct categories, useful for discovery.
- `mountComponent(id, host, options?)`: appends a scoped component root; returns a cleanup function. Unknown IDs, invalid hosts or non-function callbacks throw.
- `dispose.element`: generated root node; use it if you need to style or inspect this component instance.
- `dispose()`: removes only that instance, aborts listeners, disconnects observers, cancels animations, animation frames and timers. Idempotent.
- `options.onAction(event)`: optional callback. Events have `{ component, action, ...detail }`. The same detail is dispatched through a bubbling `motionforge:action` CustomEvent from the component root. Use either integration method.
- Loading components expose actual external state controls: `dispose.setProgress(percent)` and `dispose.setLoading(boolean)`. These are available only on their respective component.
- UI strings are treated as plain text, not trusted HTML. Use `onAction` to handle application navigation, saving, analytics, purchase or validation. Components do not pretend to implement a product's backend.
- The selection/initial state is local to each instance. To switch an instance's options or component type, dispose and mount again.

Theme each root using CSS custom properties:

```css
.my-product .mf-component {
  --mf-bg: #f4f1e8;
  --mf-paper: #fff;
  --mf-ink: #1b342c;
  --mf-accent: #2b6655;
  --mf-accent-ink: #fff;
  --mf-muted: #536158;
  --mf-border: #bcc7bf;
  --mf-radius: 8px;
}
```

If you replace these tokens, repeat contrast checks. Reduced motion honors the OS setting; for a product-level motion setting, set `data-motion="reduce"` on a containing element before mounting, and remount when changing that preference. Keep system preference as the stronger override. Decorative visuals are non-essential, and content is visible without animations.

## Options and action events

All options are optional. The `items` option is an array of labels; entry objects use plain strings. The common `onAction` callback or custom event exposes these action names (details vary by component).

| ID | Options | Action event / state |
|---|---|---|
| animated-nav | brand, label, items | navigate (index, value) |
| disclosure-menu | brand, items | navigate (value) |
| breadcrumb | items, hrefs | navigate (value); hrefs may be relative, same-page anchors, or HTTP/S |
| command-palette | title, items | command (value) |
| split-hero | title, kicker, text, cta, imageSrc, imageAlt | explore |
| editorial-hero | title, kicker, text, cta | read |
| product-hero | title, kicker, items | feature (value) |
| image-reveal-card | title, kicker, text, cta, imageSrc, imageAlt | view |
| tilt-card | title, kicker, text | select (value) |
| expandable-card | title, kicker, text, cta | toggle (open), deliverables |
| filter-cards | entries: [{name, category}] | filter, select (value) |
| comparison-card | title, text, items, prices | change, select (value, price) |
| before-after | before, after | compare (value, 0–100) |
| line-reveal | title (newlines separate lines) | replay control |
| word-stagger | title | replay control |
| text-cycle | items, kicker | change (value) |
| count-up | label, value, locale | replay control; accessible value remains constant |
| tracking-lab | title | tracking (value in pixels) |
| underline-links | items | select (value) |
| magnetic-button | label | activate |
| ripple-button | label | activate |
| copy-button | value | copy (value) only after successful clipboard operation |
| segmented-control | label, items | change (value, index) |
| toggle-switch | label, text, checked | change (boolean value) |
| tooltip | label, text | hover/focus/touch; Escape dismissal |
| toast-stack | label, text | show, dismiss |
| favorite-button | label, selected | change (boolean value) |
| quantity-stepper | label, value, max | change (numeric value) |
| reading-progress | items | progress tied to actual panel scrolling |
| sticky-story | items | chapter (index, value) |
| horizontal-story | items | previous/next controls and current position |
| parallax-layers | title, kicker | local scroll controls decoration only |
| timeline-scrub | label | scrub (0–1 value) |
| section-reveal | items | scroll observer; reveals visible steps |
| pointer-spotlight | title, kicker, text | pointer decoration; no interaction is required |
| canvas-orbit | title | motion (boolean value) |
| animated-grid | title | motion (boolean value) |
| color-field | label | hue (numeric value, 0–360) |
| modal-dialog | label, title, text, confirm | open, close, confirm |
| side-drawer | label, title, text, confirm | open, close, confirm |
| tabs | label, items, panels | change (index, value) |
| accordion | entries: [{title, text}], single | toggle (index, open) |
| carousel | label, items | slide (index, value) |
| workflow-stepper | items | step (index, value), complete |
| progress-loader | label, value, demo | setProgress(percent), demo-complete, demo-cancel |
| skeleton-loader | title, text, loading, demo | setLoading(boolean), loading (boolean value) |
| page-transition | items | navigate (index, value) |
| manual-marquee | items | motion (boolean value) |

**Production loading:** disable the optional local demos and update the component based on genuine application state. Do not use simulated progress to misrepresent a download or server task.

```js
const dispose = mountComponent('progress-loader', host, { demo: false, value: 0 });
// Called when your actual operation reports received bytes:
function update(received, total) {
  if (total > 0) dispose.setProgress(received / total * 100);
}
```

## Validation

- Run `npm run build`, then `npm run serve` to explore the visual documentation. Preview URLs accept `?component=component-id`.
- Run `npx playwright test browser-tests/components.spec.mjs` after building. Every catalog entry is mounted and disposed under desktop, mobile and mobile reduced-motion views; scripted behavior and accessibility are tested separately.
- Keyboard checks are designed against the [WAI-ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/patterns/). Automated axe-core scans cannot establish complete accessibility compliance. Test with actual assistive technology, product strings, input hardware and themes.
- React cleanup follows [React's effect contract](https://react.dev/reference/react/useEffect). Test app-specific route transitions, especially with Next.js, before publishing.
