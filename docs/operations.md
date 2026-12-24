# Operating NestForge locally

## Startup and recovery

The [Compose stack](../compose.yaml) runs PostgreSQL 16, Redis 7.4, a one-time migrator and a Node 22 API with an embedded BullMQ worker. Redis uses append-only persistence and the noeviction policy. Only the API port is published, on loopback. Each database has a named volume. Compose reads the host port from `PORT` and uses port 3000 inside the container.

```sh
docker compose config --quiet
docker compose build api
docker compose up -d --no-build --wait
docker compose ps -a
docker compose logs --tail 40 migrate api
docker compose exec -T api node < test/stack.cjs
```

A successful migration container exits with code 0. The smoke check verifies both probes, Swagger visibility and recent queue completion. On first start allow a minute for the worker. Run `docker compose down` to stop the stack and keep its data. Avoid deleting volumes during routine restarts. Changing a password in the environment does not update a database already initialized in a volume.

| Endpoint | Expected behavior |
| --- | --- |
| `GET /health/live` | 200 when the HTTP process responds, even during a dependency outage. |
| `GET /health/ready` | 200 when the users table is accessible, Redis answers PING and the local worker is running. Returns 503 after a failed check or a two-second deadline. |
| `GET /docs` and `GET /docs-json` | Public Swagger UI and OpenAPI JSON when explicitly enabled. Otherwise both return 404. |

Use readiness to decide when to send traffic. Liveness alone does not establish that the API can handle requests. At initial startup both dependencies must be available. After startup the clients reconnect when a dependency returns. If startup fails, inspect the service logs, correct connection settings and repeat the startup commands.

## Migrations

Use an empty PostgreSQL database with the default public schema. Automatic schema synchronization and automatic migration on API startup are disabled. Compose applies the compiled migrations separately. When running outside Compose, run migrations before starting the API. Use only one migrator per database.

```sh
npm run migration:show
npm run migration:run
npm run migration:generate -- src/migrations/DescribeChange
```

Generate only after changing entities on a development database with all previous migrations applied. Review the SQL in both directions and commit the migration with the entity changes. To check for drift without creating a file, run `npm run migration:generate -- src/migrations/Drift --check`. After building, the equivalent apply command is `npm run migration:run:prod`.

**Existing Phase 1 database** — Back it up and work on a restored copy. The baseline creates tables and enums that may already exist. Check the migration history, compare the restored schema with [the baseline](../src/migrations/1798086811554-Baseline.ts) and run the drift check. Only if the schema matches and the baseline is the sole pending migration, record it with `npm run migration:run -- --fake`. Verify with `migration:show` and the application tests. Reconcile discrepancies in a separate reviewed migration before adopting the baseline. Never fake a batch of pending migrations.

**Rollback** — Stop writers and workers first. A failed transactional migration should leave the preceding schema intact. Verify history before retrying. For a compatible schema, restart the previous image. For a reviewed, reversible change, `npm run migration:revert` executes the last down migration. The baseline down migration drops all application tables and data. Use it only in a disposable database. Restore a verified backup for recovery when rollback would lose data.

## Queue behavior

Every API replica runs a worker. A shared scheduler in the `maintenance` queue submits `expire-verification-codes` once a minute. It changes only pending codes past their expiry, so retrying the job is safe. Request handlers still enforce expiration. No codes, passwords or user records travel in the job payload. BullMQ keeps 50 successes and 100 failures and makes up to three attempts with exponential backoff.

Use a distinct `QUEUE_PREFIX` per environment sharing Redis. Workers on the same prefix must use the same PostgreSQL database. Readiness checks connectivity and worker state. The smoke check also verifies recent job completion.

## Compatibility

Profile updates accept email, full name, phone and profile image URL. Use the authenticated change-password route for password changes and administrative user management for role changes. SMTP and S3 remain optional. This local Compose configuration uses a single database owner. A production rollout should separate migration and runtime permissions and provide managed secrets, backups and encrypted service connections.
