# Security policy

NestForge is a development preview. Security fixes target the current development branch and the latest release candidate. Older snapshots have no maintenance commitment.

## Report privately

Use the repository’s **Security → Report a vulnerability** option when available. If private reporting is unavailable, contact a maintainer through a verified private channel listed on the repository or maintainer profile. If no channel is listed, ask publicly for a private contact without describing the issue. Never post sensitive details in issues, pull requests, discussions or CI logs.

Include the affected version or commit, affected component, observed impact, expected behavior and minimal reproduction using synthetic data in an isolated environment. Redact tokens, request bodies, account identifiers, mail credentials and database URLs. Share only the minimum information needed to assess the report.

## Handling reports

Maintainers should acknowledge the report privately, assess affected versions, agree on disclosure timing and prepare a regression test and fix in private. Publish remediation guidance and credit the reporter only with consent. Avoid public CI artifacts containing private reports.

If credentials were exposed, revoke or rotate them at the provider, invalidate affected sessions and review access logs. Removing a value from a commit or template does not invalidate it. For installations derived from the original starter, see the [Phase 1 audit](docs/phase-1-audit.md).
