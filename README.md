# NestForge

**Generate a NestJS 11 API and make your first authenticated request locally.** The CLI creates a TypeScript project with its own secrets, PostgreSQL migrations, JWT login, role permissions and a Redis-backed worker. Docker Compose starts the services together.

[First authenticated request](docs/onboarding.md) · [CLI options](docs/cli.md) · [Roadmap](ROADMAP.md) · [Contribute](CONTRIBUTING.md)

[![Release candidate](https://img.shields.io/badge/release-v0.1.0--rc.1-b45309)](https://github.com/Konay1092/nestforge/releases/tag/v0.1.0-rc.1)
[![Node.js 22](https://img.shields.io/badge/Node.js-22-38761d)](docs/onboarding.md)
[![MIT license](https://img.shields.io/badge/license-MIT-2563eb)](LICENSE)
[![Good first issues](https://img.shields.io/github/issues/Konay1092/nestforge/good%20first%20issue?label=good%20first%20issues)](https://github.com/Konay1092/nestforge/labels/good%20first%20issue)

> **Release candidate for evaluation.** Use [Konay1092/nestforge](https://github.com/Konay1092/nestforge) or the [verified release archive](https://github.com/Konay1092/nestforge/releases/tag/v0.1.0-rc.1). The npm package named `nestforge` is unrelated.

## Quick start with Docker Compose

Start with Git, Node 22, curl, Docker Compose v2 and a running Docker engine. From a new working directory, run the following in Bash or Zsh.

```sh
git clone --depth 1 --branch v0.1.0-rc.1 https://github.com/Konay1092/nestforge.git
node nestforge/cli/create.cjs trail-api --yes --port 4100 --swagger
cd trail-api
docker compose build api
docker compose up -d --no-build --wait
curl -fsS http://localhost:4100/health/ready
```

Expect `{"status":"ready"}`. Open [Swagger UI](http://localhost:4100/docs) and try `GET /api/auth/profile`. A **401** is expected until you sign in. [Seed a local admin and get a 200](docs/onboarding.md#4-seed-a-disposable-administrator).

The CLI creates `trail-api` beside the starter checkout. Work in that directory and keep the generated `.env` private. To choose settings interactively, use `node nestforge/cli/create.cjs` in place of the generator command above. Swagger, uploads and GitHub CI are optional. No mail server or cloud account is required for the quick start.

Run `docker compose down` in the app directory to stop the services and keep the data.

## What runs where

```mermaid
flowchart LR
  Client[Local client] -->|HTTP| API[NestJS API]
  Migration[One-time migration] -->|Schema| PG[(PostgreSQL)]
  Migration -->|Must finish before startup| API
  API -->|TypeORM| PG
  API -->|Schedule jobs| Redis[(Redis)]
  Redis -->|BullMQ| Worker[Worker in API process]
  Worker -->|Expire pending codes| PG
```

The worker checks overdue verification codes every minute. Request handlers still enforce expiry. A separate migration container exits after success. The generated stack keeps PostgreSQL and Redis off the host network and publishes the API on loopback.

| Goal | Where to start |
| --- | --- |
| Check the process and dependencies | `GET /health/live` checks HTTP. `GET /health/ready` checks PostgreSQL, Redis and worker state. |
| Test a scheduled job | Run `docker compose exec -T api node < test/stack.cjs` in the generated directory. |
| Sign in | `POST /api/auth/login` accepts email and password. Send the returned access token as a bearer token on protected requests. |
| Manage access | Explore `/api/users`, `/api/roles` and `/api/activity-logs` with the appropriate permissions. |
| Configure integrations | SMTP starts disabled. Configure `/api/settings/smtp` for email codes. Signed uploads require `--uploads`, S3 configuration and a trusted signing service. |
| Upgrade an existing database | Read the [baseline adoption and recovery guide](docs/operations.md) **before applying migrations**. Reverting the baseline drops application tables. |

## Develop the starter

To contribute, clone the default branch of your fork. In the starter checkout, run `npm ci` and `npm run verify`. These check lint, build, unit tests, HTTP routes and CLI generation. For the account lifecycle suite, point `TEST_DATABASE_URL` at a disposable PostgreSQL database with schema creation rights and run `npm run test:postgres`.

<details>
<summary>Run the starter checkout directly without Docker</summary>

Start PostgreSQL and Redis 7.4 with the noeviction policy. Use an empty database. If no .env exists, copy .env.example to .env. Set the database and Redis connection values. Generate two distinct secrets with `openssl rand -hex 32` for JWT_SECRET and JWT_REFRESH_SECRET. Enable Swagger only on a trusted network.

```sh
npm ci
npm run migration:run
npm run db:seed
npm run start:dev
```

The default URL is http://localhost:3000/. Seeding creates no administrator unless all three SEED_ADMIN variables are supplied. See [onboarding](docs/onboarding.md) for an example. The development-only `db:clear` and `db:reset` commands require CONFIRM_DB_CLEAR to match DB_NAME and permanently clear application data.

</details>

## Help shape the next release

- **Tests** · [Check the CLI's port boundaries](https://github.com/Konay1092/nestforge/issues/1). No Docker required.
- **Documentation** · [Try the quick start in PowerShell](https://github.com/Konay1092/nestforge/issues/2).
- **Backend** · [Combine user search and ban filters](https://github.com/Konay1092/nestforge/issues/3).

See the [public roadmap](ROADMAP.md) for priorities. [Report a setup problem](https://github.com/Konay1092/nestforge/issues/new?template=bug.yml) with the failing step and redacted output. Use the [private security process](SECURITY.md) for sensitive reports.

[Contributor guide](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [Release checklist](docs/releasing.md) · [CI](.github/workflows/ci.yml) · [Release workflow](.github/workflows/release.yml)

## License and origins

NestForge builds on the NestJS TypeORM template by Arkar Min (Kei). The [MIT license](LICENSE) preserves the original copyright notice. See the [dependency review](docs/licensing.md) and [original audit](docs/phase-1-audit.md) before adopting an older installation.
