# Changelog

## Unreleased

### Fixed

- User listing now keeps the search filter when it is combined with the `isBanned` status filter.

## 0.1.0-rc.1

First release candidate of [Konay1092/nestforge](https://github.com/Konay1092/nestforge), a NestJS API starter for local evaluation. The npm package named `nestforge` is unrelated.

### Added

- An interactive project generator with independent local secrets, configurable HTTP port and optional Swagger, upload routes and GitHub CI.
- A PostgreSQL migration baseline, Docker Compose stack, Redis-backed BullMQ worker and live and ready probes.
- API documentation, automated checks, contributor guidance and a draft release workflow.

### Changes for existing users

- User listing and user lookup require Users read access. Activity-log routes enforce the declared read or create permission. Review grants before upgrading.
- The upload controller can be disabled with `UPLOADS_ENABLED=false`. Existing installations keep the routes by default.
- Automatic schema synchronization is disabled. Follow docs/operations.md before adopting the baseline on a preexisting database. Reverting the baseline drops application tables.
- Replaced ua-parser-js v2 with MIT-licensed 1.0.42. See the [license inventory](https://github.com/Konay1092/nestforge/blob/v0.1.0-rc.1/docs/licensing.md).
- Review docs/phase-1-audit.md and rotate credentials from old installations.

### Try the candidate

Verify the CLI archive against SHA256SUMS and follow the [CLI guide](https://github.com/Konay1092/nestforge/blob/v0.1.0-rc.1/docs/cli.md). This preview has no production support commitment.
