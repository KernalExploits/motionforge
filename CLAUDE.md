# MotionForge contributor instructions

- Inspect the existing framework, styles and dependency list before choosing a library. Do not add GSAP, Lenis, Three.js or a component framework just because it is available.
- Load only the skill that matches the task. Read its local references/examples when a decision requires them; do not preload the complete catalog.
- Define purpose, visual hierarchy, layout and interaction states, then implement the smallest appropriate solution. Preserve content readability when animation is disabled or JS fails.
- Prefer semantic HTML, native controls, CSS layout, focus visibility, reduced-motion support and lifecycle cleanup. Keep user configuration intact.
- Avoid pasting proprietary artwork, proprietary frontend assets, unlicensed fonts or brand designs. Do not infer usage rights from accessibility.
- Use the quality engine and browser fixtures for real evidence. Report actual checks, failures and untested behavior. Do not make up a design or performance score.
- Before merging: `npm ci`, `npm run test:skills`, `npm test`, `npm run build`, `npx playwright install chromium`, `npm run test:browser`, and `npm run audit:deps`.
- Skill docs must use a lowercase hyphenated folder and matching frontmatter `name` and precise trigger description. Keep instructions concise and references local/linked.
