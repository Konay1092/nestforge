# NestForge

[Konay1092/nestforge](https://github.com/Konay1092/nestforge) is an independent NestJS starter. Use this repository or its [GitHub releases](https://github.com/Konay1092/nestforge/releases). The npm package named `nestforge` belongs to a different project. See the [dependency review](docs/licensing.md).

NestForge is a NestJS 11 API starter for TypeScript, PostgreSQL and TypeORM. It includes JWT login, email verification codes, role-based permissions, activity logs, SMTP settings and signed S3-compatible uploads.

**Release candidate · 0.1.0-rc.1** — Redis and BullMQ handle background maintenance. See the [operations guide](docs/operations.md) for the migration workflow, recovery and queue behavior. For an existing database, read the [original audit](docs/phase-1-audit.md) and the baseline adoption instructions before applying changes.

## Create a new project

With Node 22, run `npm run cli` from this checkout to select the project name, port, Swagger, signed upload routes and optional GitHub CI. For unattended setup, run the following commands.

```sh
npm run cli -- orders-api --yes --port 4100 --swagger --ci
cd orders-api
docker compose build api
docker compose up -d --no-build --wait
docker compose exec api node dist/seeders/seed.js
```

The generator creates a private local .env and refuses existing directories. Open [the sample API documentation](http://localhost:4100/docs) when the stack is ready. See the [CLI guide](docs/cli.md) for standalone archive installation and options.

## Quick start with Docker Compose

Start Docker and copy `.env.example` to `.env` if you do not already have one. Generate four separate values with `openssl rand -hex 32` for `DB_PASSWORD`, `REDIS_PASSWORD`, `JWT_SECRET` and `JWT_REFRESH_SECRET`. Keep them private. Set `SWAGGER_ENABLED=true` for local API exploration.

```sh
docker compose build api
docker compose up -d --no-build --wait
docker compose exec api node dist/seeders/seed.js
curl http://localhost:3000/health/ready
```

Compose applies migrations before starting the API. The seed command creates roles, permissions and disabled SMTP settings. To create a first admin, export `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PHONE` and `SEED_ADMIN_PASSWORD` in your shell, then run the command below. Choose a unique phone and a password of at least 12 characters and at most 72 bytes.

```sh
docker compose exec -e SEED_ADMIN_EMAIL -e SEED_ADMIN_PHONE -e SEED_ADMIN_PASSWORD api node dist/seeders/seed.js
unset SEED_ADMIN_EMAIL SEED_ADMIN_PHONE SEED_ADMIN_PASSWORD
```

Open [Swagger UI](http://localhost:3000/docs) or [OpenAPI JSON](http://localhost:3000/docs-json) when enabled. Sign in through `POST /api/auth/login` and paste the access token into **Authorize**. Both documentation routes are public when enabled and off by default.

## Run without Docker

Use Node 22, npm, a dedicated empty PostgreSQL database and Redis 7.4. Set the database and Redis variables in `.env` to match the local services. Use distinct random JWT secrets as above. Start Redis with the noeviction policy. If creating an admin, supply the three seed variables only for the seed command.

```sh
npm ci
npm run migration:run
npm run db:seed
npm run start:dev
```

In another terminal, run `curl http://localhost:3000/`. The default response is `NestForge API`. Set `APP_NAME` to customize it.

## API overview

| Route | Purpose |
| --- | --- |
| `POST /api/auth/login` | Send JSON with `email` and `password`. The response contains tokens or a two-factor challenge. |
| `GET /api/auth/profile` | Send the access token as `Authorization: Bearer <token>`. |
| `/api/users` and `/api/roles` | Manage accounts and permissions. |
| `/api/activity-logs` | Inspect recorded actions. |
| `/api/settings/smtp` | Configure email before enabling two-factor login or password recovery. SMTP starts disabled. |
| `/api/common/upload` | Configure the AWS variables and a separate random `APP_KEY` for signed requests. Keep the key on a trusted server. |

## Development checks

```sh
npm run verify
```

The HTTP smoke tests exercise the welcome route without a database. For the account lifecycle suite, set `TEST_DATABASE_URL` in your shell to a disposable PostgreSQL database, then run `npm run test:postgres`. The suite creates and drops a unique schema and substitutes a local email fake. It needs permission to create schemas.

`npm run lint:fix` applies automatic fixes. The regular lint command leaves files untouched.

## Local data cleanup

`db:clear` truncates mapped tables. `db:reset` clears and reseeds them. Both require development mode and an explicit `CONFIRM_DB_CLEAR` equal to `DB_NAME`. Check the host and database before running either. Clearing data cannot be undone without a backup.

## Project resources

- [Contribution guide](CONTRIBUTING.md) and [private security reporting](SECURITY.md)
- [Changelog](CHANGELOG.md) and [release checklist](docs/releasing.md)
- [CI workflow](.github/workflows/ci.yml) and [draft release workflow](.github/workflows/release.yml)

## Attribution

NestForge builds on the NestJS TypeORM template by Arkar Min (Kei). The original [MIT license and copyright notice](LICENSE) are preserved. Third-party dependencies have their own licenses.
