# Installation and command-line reference

MotionForge requires Node.js 22.12 or newer. Its CLI uses Node's built-in file
and process APIs, so skill installation does not need Python, Bash, PowerShell
scripts, a network connection, or an installed frontend framework. Use the
same commands in a Windows terminal, Linux shell, or macOS shell.

## Install from a checked-out copy

From the MotionForge checkout:

```sh
npm ci
npm link
```

Then change into the project that should receive skills. Alternatively avoid
global npm links entirely by running the CLI with Node:

```sh
node /path/to/motionforge/bin/motionforge.mjs --help
```

On Windows use the equivalent absolute filename with quotes if it contains
spaces. A published npm package is not required. A consumer can also install
the local checkout with `npm install --save-dev /path/to/motionforge` and
invoke its script through `npx --no-install motionforge` or npm scripts.

## Everyday workflow

```sh
motionforge init
motionforge install
motionforge list
motionforge doctor
motionforge audit
```

- **init** detects the nearest project (package.json or Git root), identifies
  the framework and commonly used motion/testing packages, and creates
  `.motionforge.json`. It leaves an existing configuration untouched. It
  does not install skills or dependencies.
- **install** copies every bundled skill directory into the selected agent's
  discovery directory. Pass exact skill names to install a subset.
- **list** reports the packaged skills and their installation status.
- **add** installs only the specified bundled skills. Run `list` first to find
  their exact names.
- **update** refreshes previously managed skills from the version of
  MotionForge you are currently running. It does not self-update MotionForge
  from the network; first update your checked-out/package copy separately.
- **doctor** validates the packaged skill directories and detects changed or
  missing managed copies. It exits nonzero for missing/modified managed
  directories and malformed data. Outdated and obsolete records are reported
  as informational findings.
- **audit** runs actual quality checks. Without a URL it performs source checks
  only. Pass an HTTP(S) address to enable browser checks; browser dependencies
  and binaries must be present.
- **remove** uninstalls named, unmodified, MotionForge-owned skills only. Use
  `remove --all` to explicitly remove every managed skill for the selected
  target(s).

```sh
motionforge add frontend-motion
motionforge update frontend-motion
motionforge remove frontend-motion
motionforge list --json
motionforge --version
```

## Agent and project scope

By default, MotionForge detects existing agent directories in the project.
If only one is present, that agent is selected; if both are present, both are
selected. With no agent-specific directory, Claude Code is the default.

| Scope | Claude Code | Codex |
| --- | --- | --- |
| project (default) | `.claude/skills/<skill>/SKILL.md` | `.agents/skills/<skill>/SKILL.md` |
| user | `~/.claude/skills/<skill>/SKILL.md` | `~/.agents/skills/<skill>/SKILL.md` |

On Windows `~` means the user home directory reported by Node. The CLI
intentionally uses the standard documented paths; users with custom Claude
configuration directories should use Claude's native plugin installation or
copy skills to their configured directory themselves.

```sh
motionforge init --target both
motionforge install --target both
motionforge install --scope user --target claude
motionforge install --cwd "/absolute/path/to/project" --target codex
```

Explicit CLI options take precedence over the existing project's
`.motionforge.json` settings. Without `--cwd`, the CLI searches upward from
the current directory; with `--cwd`, it operates in exactly that existing
directory. In a monorepo, run with `--cwd` at the repository root for shared
skills or a package root for package-local skills.

Install copies the entire skill, including example and reference files, not
just the Markdown instructions. The standard skill format is portable across
Agent Skills-compatible implementations, but discovery paths and plugin
installation behavior are implementation-specific. The CLI currently supports
Claude Code and Codex discovery paths. For another agent, copy a complete
skill directory to that agent's documented discovery location. This CLI never
edits agent settings, hooks, authentication, or existing skills it does not own.

MotionForge also provides its separate Claude Code plugin manifest; use the
native plugin distribution approach described in the main installation guide
when you prefer plugin namespacing instead of individual project skills.

## Ownership and safe recovery

The CLI records installed skill names, versions, and SHA-256 hashes of tree
contents in `.claude/.motionforge-skills.json` or
`.agents/.motionforge-skills.json`. This file is not an agent configuration
file. Do not edit it to claim ownership over a folder you created yourself.

A skill is **available** when it isn't installed, **installed** when its
contents match the current bundle, **outdated** when it matches the prior
installed hash but the bundled version changed, **missing** when its owned
directory disappeared, **modified** when its contents differ from the
installed hash, **unmanaged** when a folder exists without an ownership
record, and **obsolete** when a previously managed skill is no longer in the
bundle.

Installation, updating, and removal refuse collisions or modified skill
directories instead of silently overwriting user edits. Copy or rename your
customized skill to a safe location before intentionally replacing it. If the
directory is missing but its ownership record is present, running
`motionforge update <skill>` restores the bundled copy. If a skill is no
longer bundled, remove it explicitly while its contents remain unchanged.

Each mutating command preflights its targets, uses a temporary staging
directory and exclusive ownership lock, rechecks the hashes, and rolls back
ordinary operation failures. It does not promise atomicity across a machine
crash or concurrent non-MotionForge editing. A process crash may leave
`.motionforge-skills.lock` or a `motionforge-stage-*` directory in the
agent configuration directory; inspect them and recover staged files before
removing a stale lock. Symbolic links and junctions in installation locations
or skill trees are rejected rather than followed.

## Audit usage

Install browser binaries as needed:

```sh
npx playwright install chromium
motionforge audit
motionforge audit http://localhost:4173 --output-dir audit-report
motionforge audit http://localhost:4173 --baseline-dir baselines --update-baseline
motionforge audit http://localhost:4173 --baseline-dir baselines --output-dir audit-report
```

Use baseline update only after intentionally reviewing the new visual
outcome. The audit command exits nonzero when the quality engine reports
a failing result. Refer to the audit documentation for coverage and
limitations; it never treats unperformed checks as passing.

## Official references

- [Agent Skills specification](https://agentskills.io/specification)
- [Claude Code: extend Claude with skills](https://code.claude.com/docs/en/skills)
- [Claude Code plugin installation](https://code.claude.com/docs/en/plugins/install)
- [Codex skill discovery and distribution](https://developers.openai.com/codex/skills)
