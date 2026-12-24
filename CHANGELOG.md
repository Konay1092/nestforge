# Changelog

## 0.1.0-rc.1

First NestForge release candidate. Prepared for local evaluation.

### Added

- An interactive project generator with independent local secrets, configurable HTTP port and optional Swagger, upload routes and GitHub CI.
- A PostgreSQL migration baseline, Docker Compose stack, Redis-backed BullMQ worker and live and ready probes.
- API documentation, automated checks, contributor guidance and a draft release workflow.

### Changes for existing users

- User listing and user lookup require Users read access. Activity-log routes enforce the declared read or create permission. Review grants before upgrading.
- The upload controller can be disabled with `UPLOADS_ENABLED=false`. Existing installations keep the routes by default.
- Automatic schema synchronization is disabled. Follow docs/operations.md before adopting the baseline on a preexisting database. Reverting the baseline drops application tables.
- Review docs/phase-1-audit.md and rotate credentials from old installations. Review dependency licenses and outstanding risks before distribution.

### Try the candidate

Verify the CLI archive against SHA256SUMS and follow docs/cli.md. This preview has no production support commitment.
