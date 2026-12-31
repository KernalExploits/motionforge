# Research and engineering decisions

Research snapshot: 2026-12-31. Sources below are maintainers' documentation, repository pages, primary policy documents, and award listings. This is a design and implementation rationale, not a claim that external products were benchmarked, nor evidence of MotionForge user adoption. See the project's verification report for executed tests and limitations.

## 1. Problem and positioning

A coding agent can already write animations, install a UI kit, or inspect a screenshot. The recurring engineering gap is the handoff between those jobs: selecting the lightest appropriate technique, applying a context-specific composition, keeping state usable without animation, verifying real behavior, and shipping a maintainable implementation.

MotionForge therefore treats frontend development as a reproducible pipeline rather than a prompt collection:

1. Inspect the framework, existing components, dependency versions, content, and constraints.
2. Establish visual hierarchy, a small semantic token system and a motion rationale tied to the product's purpose.
3. Select a focused implementation skill and the relevant example/component; do not install every animation engine.
4. Preserve the no-JavaScript or reduced-motion experience where practical. Separate animation from essential interaction.
5. Test browser behavior, mobile layouts, accessibility, cleanup and loading characteristics.
6. Report findings with observed evidence and make remaining risks explicit.

This is a differentiation hypothesis, not a claim that other projects lack these abilities or that MotionForge is the first.

## 2. Agent Skills and ecosystem research

| Primary source | Existing strengths | MotionForge decision |
|---|---|---|
| [Agent Skills specification](https://agentskills.io/specification), [overview](https://agentskills.io/home) | Portable folder-based procedural knowledge; discovery metadata and on-demand activation. | Self-contained skill directories and precise activation descriptions. Avoid forcing an entire manual into context before the task needs it. |
| [Claude Code skills](https://code.claude.com/docs/en/skills) | Agent Skills compatibility, workspace/user discovery, optional invocation controls and supporting scripts. | Use conventional project and user paths, keep custom Claude-only extensions separate when needed, and avoid changing the user's global instructions. |
| [Claude plugins](https://code.claude.com/docs/en/plugins/overview), [installation](https://code.claude.com/docs/en/plugins/install) | Installable bundles, namespacing and marketplace updates. | Native plugin layout with manifest under `.claude-plugin/`, actual skills outside that metadata directory; standalone copies remain portable. |
| [Anthropic frontend-design skill](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | Specific-to-brief art direction, typography, visual hierarchy, deliberate motion, screenshot critique. | Derive original workflows from these principles, add executable examples and validation rather than repeat its prose. |
| [Anthropic web-artifacts-builder](https://github.com/anthropics/skills/tree/main/skills/web-artifacts-builder) | Scripts and configured React component tooling for Claude artifacts. | Prefer integration into the developer's existing repository and preserve the framework and styling conventions. |
| [Vercel Agent Skills](https://github.com/vercel-labs/agent-skills) | Maintainer-authored React and web-performance recommendations, review procedures and scripts. | Reuse the idea of prioritized evidence-based audits, with independent animation-specific examples and browser quality gates. |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Broad design intelligence, searchable design-system guidance and multi-platform installation. | Do not duplicate its design data. Focus on execution, lifecycle ownership, and observable browser behavior rather than additional style presets. |
| [Official GSAP skills](https://github.com/greensock/gsap-skills), [Lenis's upstream skills](https://github.com/darkroomengineering/lenis/tree/main/skills/lenis) | First-party animation APIs and integration patterns; upstream-specific expertise. | Link to upstream; combine engines only when justified. Own the cross-engine interaction/cleanup and test workflow, not upstream API completeness. |
| [Emmraan agent skills guide](https://github.com/Emmraan/agent-skills/blob/main/SKILLS_INSTALLATION_GUIDE.md) | Large creative-web and animation skill packs. | Offer a narrower frontend-focused lifecycle, portable components and repeatable verification rather than compete on skill count alone. |
| [shadcn/ui docs](https://ui.shadcn.com/docs), [registry](https://ui.shadcn.com/docs/registry) | Source distribution, composable UI primitives, predictable component customization. | Favor individually selectable, inspectable source with understandable dependencies and adaptation instructions. |

### Progressive disclosure

The portable metadata requires a folder-matching identifier (1 to 64 lowercase letters/digits/hyphens, no leading/trailing/repeated hyphen) and a nonempty task description up to 1024 characters. The latter should state what the skill does and when it applies. Use only the standard optional metadata unless an agent-specific feature is necessary. Put runtime examples in scripts or assets, longer theory in references, and keep relative references valid after copying only the skill folder.

Claude Code supports individual skill copies in a repository's `.claude/skills/<name>/SKILL.md` or user home `~/.claude/skills/<name>/SKILL.md`. A plugin is a root containing a `.claude-plugin/plugin.json` manifest plus sibling `skills/` directory. The command for adding a marketplace references a repository or local source containing `.claude-plugin/marketplace.json`. These are distinct installation mechanisms; do not assume editing one settings file is equivalent to installing a plugin.

Use task-shaped, non-overlapping descriptions (e.g. scroll timeline versus navigation transition). Keep instructions compact; do not automatically read every example, run every script, include all dependencies, or claim a fixed token reduction. To evaluate context efficiency, compare the actual input token use and outcome for representative tasks with and without a relevant skill, using the same model/version, prompts and baseline. Report the measured distributions and sample sizes, not a guessed percentage.

## 3. Stack selection and motion ownership

| Technology | Use when | Avoid/fallback | Lifecycle and verification |
|---|---|---|---|
| Platform CSS / WAAPI (Web Animations API) | Local feedback, state transitions, simple reveals. | Do not add an engine merely to animate opacity/transform. | Cancel animations, preserve final state, test keyboard/touch and motion preference. |
| [GSAP](https://github.com/greensock/GSAP) / [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) | Timelines coordinating multiple targets; pinned or scrubbed narrative. | Prefer ordinary scrolling/IntersectionObserver for simple entrance. Avoid unnecessary layout animation and pinning on small screens. | Register needed plugins, scope animations to a component/context, use matchMedia/revert or [useGSAP](https://github.com/greensock/react) for React, refresh only after meaningful layout change. Verify multiple mounts and scroll restoration. |
| [Lenis](https://github.com/darkroomengineering/lenis) | An intentional smooth-scroll experience; coordination with scroll timelines. | Native scrolling for forms, text-heavy pages, reduced motion, inaccessible nested scroll and performance fallback. | One frame clock (never both independent RAF and GSAP ticker). Synchronize ScrollTrigger updates, call destroy/remove callbacks on cleanup, test wheel, touch, anchor links and keyboard. |
| [Motion](https://github.com/motiondivision/motion), [reduced-motion guide](https://motion.dev/docs/react-accessibility) | Declarative component transitions, presence, gestures and shared layout. | Avoid mixing engines on the same CSS properties and elements. | Use React state for semantic state; route/browser cleanup and reduced motion configuration for animation. |
| [Three.js](https://github.com/mrdoob/three.js) | True 3D product demonstration, interactive scene, shader-based visualization. | Use CSS/SVG for 2D; static image or DOM for WebGL failure and reduced motion. | Stop loop; disconnect observers; dispose renderer, geometry, material, owned textures, render targets; do not dispose resources still shared elsewhere. Cap pixel ratio. |
| [React Three Fiber](https://github.com/pmndrs/react-three-fiber), [scaling performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance) | A scene inside React with component reconciliation and reusable mesh data. | Do not use full-time rendering for a scene that rarely changes. | Demand-driven rendering for static scenes, stable/per-frame refs, reusable materials/geometry, verified React compatibility and fallback. |
| [Vanta.js](https://github.com/tengbao/vanta) | A background effect when it is relevant to a real visual concept; rapid prototyping. | An optional enhancement, not essential content. Test explicit Three.js revision compatibility; license and browser support are separate questions. | Instantiate on mount, destroy on unmount; size to container and keep fallback CSS, disable on reduced motion and unsupported WebGL. |
| [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss), [theme variables](https://tailwindcss.com/docs/theme) | Utility-based styling in a project already using Tailwind, with semantic design tokens. | CSS variables and ordinary scoped styles for portable snippets or vanilla projects. Do not silently configure a mismatching major. | Inspect existing v3/v4 configuration, use static class names, preserve token names, test focus, color contrast and breakpoints. |
| [shadcn/ui](https://github.com/shadcn-ui/ui), [Radix UI](https://www.radix-ui.com/primitives/docs/overview/accessibility) | Composable primitives with accessible labels, focus handling, keyboard behavior and customizable styles. | Native elements when adequate (button, details, form controls). Don't recreate complex ARIA widgets unnecessarily. | Check labels, keyboard patterns, focus return, portal layering, state and real mobile interactions. |
| [React and Next.js boundaries](https://nextjs.org/docs/app/getting-started/server-and-client-components) | React adapters for lifecycle and Next.js interactive islands; static/server content can remain outside. | No browser-global access during server rendering. Do not make the entire page a client component for a motion effect. | Use client boundaries for DOM hooks and dynamic loading for browser-only engines. Test production builds and hydration. |

A robust technique is often simpler than an impressive demo. A magnetic effect can transform a decorative span but leave the button's hit area stable; split typography should retain a readable source string and hide decorative duplicate characters from assistive technology; parallax should not move controls away from the pointer. Controls must remain usable if animation is disabled. Do not use smooth scrolling to prevent intentional navigation.

## 4. Design research: patterns, not replicas

[Awwwards' Sites of the Year directory](https://www.awwwards.com/websites/sites_of_the_year/) lists Lando Norris and Messenger (2025), Igloo Inc and Opal Tadpole (2024), Lusion v3 (2023), and Pangram Pangram Foundry (2021). The [GSAP showcase](https://gsap.com/showcase/) provides further real-world references across storytelling, products and studios. These are creative references, not independent evidence of accessibility or download performance.

Specific reference observations from primary pages:

- [Lusion](https://lusion.co/): the studio describes its practice through immersive interactive/3D storytelling and an explicit portfolio-first approach. The transferable lesson is to make the central medium demonstrate the project's purpose, instead of adding visual effects to otherwise unrelated copy.
- [Pangram Pangram Foundry](https://pangrampangram.com/): the catalog includes type specimens, real typefaces, and card/list presentation. The UI itself demonstrates the product. For a developer toolkit, the comparable approach is a runnable component laboratory with clear examples, not ornamental cards presenting unsupported claims.
- An award can identify strong candidates for visual investigation, but it does not certify that an implementation is fast, usable or accessible. Use award category examples to select relevant inspiration, then inspect actual interaction and original content.

This pass reviewed publicly indexed source content and award records; it did not execute each live reference site's animations or benchmark their performance. No reference's proprietary images, logos, copy, fonts, or component source should be recreated or bundled.

### Original design workflow

1. Describe audience, primary action, meaningful content and existing visual constraints.
2. Sketch two or three composition choices before selecting the strongest. Choose typography, spacing hierarchy, color contrasts and interaction based on purpose, not a universal theme.
3. Use hierarchy from the content: visual focus, navigation, headline/lead, action, evidence, detail. Real component controls and code examples belong near their previews.
4. Apply a semantic token system with reusable values for surface, text, focus, spacing, animation duration and easing. Avoid repeated heavy card shells, unrelated decorative blobs, identical entrance effects, generic metrics and labels.
5. Use a selective signature interaction where it improves understanding. Preserve nonanimated content and keep decorative layers inert.
6. Review screenshots at multiple widths and compare with the brief. Check for alignment, crop, typographic scale, legibility, focus clipping, text overflow and useful empty/error/loading states.

Generic aesthetic detection cannot be objectively guaranteed. The toolkit should report observable heuristics, such as duplicate repeated layouts, gradient frequency, or oversized animation durations, as warnings requiring design review. Do not infer whether AI generated a website from those features.

## 5. Verification and quality engineering

| Test/measurement | Primary references | Recommended acceptance criteria |
|---|---|---|
| Browser behavior | [Playwright](https://playwright.dev/docs/intro) | Real actions/assertions for tabs, menu close, navigation, dialog escape/focus return and relevant component interactions; capture browser errors. |
| Visual regression | [Playwright screenshot comparisons](https://playwright.dev/docs/test-snapshots) | Stable viewport and browser, disable or settle animations, wait for fonts, review baseline and pixel diff. A new screenshot is not a verified regression baseline until reviewed. |
| Accessibility | [axe-core](https://github.com/dequelabs/axe-core), [Playwright accessibility](https://playwright.dev/docs/accessibility-testing), [Radix patterns](https://www.radix-ui.com/primitives/docs/overview/accessibility) | Report rule IDs and affected selectors, test keyboard and reduced motion separately. Automated checks catch some violations and do not certify WCAG. |
| Lab web performance | [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview), [Core Web Vitals](https://web.dev/articles/vitals) | Record actual test configuration and report raw metrics. LCP ≤ 2.5s, INP ≤ 200ms and CLS ≤ 0.1 are recommended field thresholds at the 75th percentile; a local lab run cannot establish field compliance. |
| Animation performance | [R3F performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance) | Count long tasks, frame interval distribution and resource use after repeat setup and cleanup. Use composited effects when possible and ensure animation is not silently active offscreen. Frame samples are environment-specific, not a guaranteed FPS. |
| Dependency/security | [npm audit](https://docs.npmjs.com/cli/v11/commands/npm-audit), [GitHub security guidance](https://docs.github.com/en/code-security) | Audit actual lockfile, distinguish dev/runtime findings, explain severity and affected package, fail strict audit for selected severity, report missing network access as unavailable. |
| Deployment | [GitHub Pages sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) | Build with relative/project-aware asset paths. Serve and test the production output. A successful build doesn't prove the public page is live; verify the deployed URL and workflow status separately. |

Measure what can be observed rather than generate a composite marketing score. A quality report should record target URL, time, browser and viewport, passed/failed/skipped/unavailable status, actual observations and actionable fixes. A missing browser package is not a passing audit. For memory, browser resource counts or JS heap snapshots after repeated mount/unmount can indicate leaks but cannot prove their absence; GPU memory especially needs targeted tooling. Check that running animations and event listeners return to the pre-mount baseline where measurable.

## 6. Dependency and redistribution licensing

MotionForge's original implementation may be MIT. External program terms remain their own. Pin lockfiles and inspect the distributed package's license and notice files rather than infer licensing from source visibility.

| Upstream source | Published license / material limitation |
|---|---|
| [GSAP repository metadata](https://github.com/greensock/GSAP/blob/master/package.json), [Standard License](https://gsap.com/standard-license) | Custom no-charge license, not MIT. Commercial web use and AI-generated integration code are permitted under that license; its restrictions include competing no-code visual animation builders and altering proprietary notices. Keep upstream dependencies external to original MIT skill/component source; do not relabel the library or create a competing visual animation editor. |
| [Lenis](https://github.com/darkroomengineering/lenis), [Motion](https://github.com/motiondivision/motion), [Three.js](https://github.com/mrdoob/three.js), [React Three Fiber](https://github.com/pmndrs/react-three-fiber), [Vanta](https://github.com/tengbao/vanta), [Tailwind](https://github.com/tailwindlabs/tailwindcss), [shadcn/ui](https://github.com/shadcn-ui/ui), [Radix UI](https://github.com/radix-ui/primitives) | MIT at the project level; preserve copyright/license notices for redistributed upstream material, and review separately licensed assets/dependencies. Motion+ premium code is not the MIT core. |
| [Playwright](https://github.com/microsoft/playwright), [Lighthouse](https://github.com/GoogleChrome/lighthouse), [Anthropic frontend-design license](https://github.com/anthropics/skills/blob/main/skills/frontend-design/LICENSE.txt) | Apache-2.0; preserve required notices, and mark modifications if redistributing covered files. MotionForge should maintain its own skill prose rather than copy Anthropic's files. |
| [axe-core](https://github.com/dequelabs/axe-core) | MPL-2.0 file-level copyleft. An MIT project can call the separately licensed dependency, but distribute covered source/modifications as required and retain notices. Prefer testing dependency use rather than vendoring. |

Do not commit node_modules, proprietary design assets, browser profiles, tokens or compiled third-party packages merely for installation convenience. Keep GSAP examples as original integration code that users can run with the upstream package. If a built demonstration bundles or serves third-party code, preserve its license notices and verify its actual distribution terms; a root MIT license alone is insufficient. Re-run package-level license inventory on each release.

## 7. Claude for Open Source

The current official [program page](https://claude.com/contact-sales/claude-for-oss) and [terms](https://www.anthropic.com/claude-for-oss-terms) describe a six-month Claude Ultra subscription for approved applicants, not a reward for publishing a repository. At least one substantive Maintainer Track route or a discretionary Ecosystem Impact Track case is needed, alongside all general requirements. These include a GitHub account of at least two years, recent public open-source activity and an OSI-approved licensed project. Current terms prohibit relying on inflated/trivial activity. See [application preparation](CLAUDE-OSS-APPLICATION.md) for a practical evidence checklist, draft and maintenance proposal.

The key contribution expected from MotionForge is maintained, reusable frontend integration and verification code. A release demonstrates engineering work but not downstream adoption. Real adoption, external contributions, reproducible issues, test records, and maintenance activity are separate evidence. No affiliation, subsidy, acceptance or eligibility is claimed.
