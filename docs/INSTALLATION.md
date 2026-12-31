# Installation options

Use Node.js 22.12+ and npm for the checked-out package/CLI. No network is needed for copying already bundled skills, but dependency installation and browser binary installation normally require registry/CDN access. Existing Claude Code and Codex configurations are not overwritten.

## Package CLI

```sh
npm ci
npm pack
# In the project that will receive skills:
npm install --save-dev /path/to/motionforge-0.2.0.tgz
npx motionforge init
npx motionforge install
npx motionforge doctor
```

For only a subset, `npx motionforge add motionforge-gsap motionforge-accessibility`. For Codex explicitly, `npx motionforge install --target codex`. To see all commands and scope/conflict behavior, read [CLI reference](CLI.md).

## Native Claude plugin

From MotionForge checkout:

```sh
claude plugin marketplace add ./
claude plugin install motionforge@motionforge-toolkit
```

Or add the public GitHub repository as marketplace source after the code is published. This uses the bundled `.claude-plugin` metadata and portable skills. For one session only, Claude Code also supports `claude --plugin-dir /absolute/path/to/motionforge`. Read the [official install instructions](https://code.claude.com/docs/en/plugins/install) for scope and version-specific behavior. Authentication, enterprise policy and plugin approvals belong to Claude Code; MotionForge does not alter them. Native plugin installation has not been tested in a logged-in Claude Code environment during this build. Standalone CLI installation was tested in temporary projects without touching real user settings.

## Manual installation or other agents

Copy the whole requested folder, including `SKILL.md`, `references/` and assets, into the documented discovery directory of your compatible agent. Do not copy only the frontmatter file, and do not assume another agent shares Claude's discovery paths. The [Agent Skills specification](https://agentskills.io/specification) defines the portable format.

## Deploy documentation

Run `npm ci` and `npm run build`; the self-contained output is `dist/site/`. Serve with `npm run serve` locally. For GitHub Pages, select **GitHub Actions** in repository Pages settings, then run `.github/workflows/pages.yml` from main. The output uses relative paths; no separate CDN or backend is required. Verify the actual deployed route and workflow logs before announcing a live URL. Other static hosts can publish the same output directory.
