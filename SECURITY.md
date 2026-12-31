# Security policy

Report potential security vulnerabilities privately using the repository's GitHub Security **Report a vulnerability** feature when available. If it is not enabled, use GitHub's private contact mechanisms to request a disclosure channel; do not include exploit details, credentials or private source in a public issue.

Include affected version, a minimal reproducible example, impact, and known mitigation. The maintainers aim to triage reports as resources allow; no fixed response SLA is guaranteed.

## Scope and safe use

- Use the audit command only on websites you are authorized to test. Browser checks execute page JavaScript. Prefer an isolated browser context and a local test environment; never use a real account session or secret material.
- The CLI should only write to requested project/user skill directories and refuse unsafe overwrites. Review installed skills as code-adjacent instructions before enabling them.
- Optional integrations are the caller's responsibility. Pin dependencies with a lockfile, apply security patches, and review advisories; do not disable TLS validation or security checks to fix a build.

Support policy: initially the latest 0.x release receives best-effort fixes. No warranty is provided under the MIT license.
