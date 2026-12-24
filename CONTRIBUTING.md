# Contributing to NestForge

Small, reviewable changes are welcome. Open a feature request before a large API or schema change so maintainers can discuss compatibility. Use [private reporting](SECURITY.md) for security issues.

## Prepare a checkout

1. Fork the repository, clone your fork and create a topic branch from the default branch.
2. Use Node 22 and npm. Run `npm ci`, then `npm run verify`. That command runs lint, compilation, unit tests, HTTP smoke tests and generator tests without an external database.
3. To exercise the runtime, follow the [quick start](README.md#quick-start-with-docker-compose). Use a dedicated database and Redis prefix. Keep all secrets in ignored local files or shell variables.

## Choose the checks for your change

| Area | What to verify |
| --- | --- |
| API and permissions | Cover a successful request and a denied or invalid request. Check response serialization, Swagger and the impact on existing clients. |
| PostgreSQL | Set TEST_DATABASE_URL to a disposable database with schema creation rights and run `npm run test:postgres`. For entity changes include a reviewed migration, a rollback plan and a drift check from the [operations guide](docs/operations.md). |
| Worker or containers | Build the Compose image, start the stack and run `docker compose exec -T api node < test/stack.cjs`. Check retry behavior and avoid logging job payloads. |
| CLI or template | Run `npm run test:cli`, pack the archive and verify a new app from it. Update cli/template.cjs when adding required files outside src. |
| Dependencies | Commit the lockfile alongside package.json and explain any new runtime or licensing requirements. |

Use `npm run lint:fix` for automatic fixes and inspect the changes before committing. Use synthetic fixtures and local fakes for external services. Keep generated applications, archives, logs and local configuration out of commits.

## Pull requests

Describe the behavior change, the reason for it and the checks you ran. Link the relevant issue. Call out migration order, changed defaults, added environment variables and recovery steps when applicable. Update the changelog for user-facing changes and keep the original MIT notice intact. Wait for CI and address review feedback before merging.
