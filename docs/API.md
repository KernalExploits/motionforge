# API quick reference

## `mountMotion(options)`

Import from `motionforge`. Required `root` DOM scope and `gsap`. Optional `ScrollTrigger`, `Lenis` constructor, `lenis` already-running instance, `reduced` override, and `reveal` GSAP settings. Reveals descendant elements with `data-mf-reveal`; the returned function is idempotent cleanup. An injected existing Lenis instance retains its own RAF and lifetime. With no explicit reduced value, media preference changes tear down/recreate the scoped motion. Caller owns the document and should not attach competing scroll controllers.

## Component runtime

Import styles from `motionforge/components/styles.css`, and `catalog` and `mountComponent` from `motionforge/components`. Consult [component documentation](COMPONENTS.md) for the catalog and exact inputs. React and Next.js users can wrap the native runtime with the package's `motionforge/components/react` client component; avoid accessing `window` while server rendering.

## Audit

`runAudit({url, cwd, ...options})` is exported from `motionforge/audit`, and the CLI provides `motionforge audit <url>`. Reports contain actual observed issues and metrics, with limitations. See [quality engine documentation](QUALITY.md) for exact options and interpretation.

## Plugin and CLI

See [CLI documentation](CLI.md) for supported flags, installation scopes, and preservation/conflict behavior. No registry publishing, Anthropic support, or automatic third-party account access is implied.
