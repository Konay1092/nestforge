# Create a NestForge API

Use Node.js 22.22.3 or later on 22.x, 24.15.0 or later on 24.x, or Node.js 26+. The Nest CLI build tools require these versions. This preview ships as a local npm archive. The package has no runtime dependencies and includes the application template.

## From a source checkout

```sh
npm run cli
npm run cli -- orders-api --yes --port 4100 --swagger --ci
```

To create a sibling project, run `node /path/to/nestforge/cli/create.cjs` from the intended parent directory. The destination must be new. Choose a lowercase name starting with a letter, up to 63 characters using letters, digits and hyphens.

## From a release archive

Place the archive and SHA256SUMS together. Verify the checksum with `shasum -a 256 -c SHA256SUMS` on macOS or `sha256sum -c SHA256SUMS` on Linux. Run the following in a new working directory containing the downloaded archive.

```sh
npm install --prefix ./tool --ignore-scripts --no-audit ./create-nestforge-app-0.1.0-rc.2.tgz
./tool/node_modules/.bin/create-nestforge-app orders-api
```

## Choices

| Option | Effect |
| --- | --- |
| `--yes`, `-y` | Accept defaults for unanswered questions. The default name is my-api. |
| `--port 4100` | Choose a host port from 1 through 65535. Defaults to 3000. |
| `--swagger` | Enable public Swagger UI and JSON for local use. |
| `--uploads` | Register signed file endpoints and generate a signing key. Supply trusted S3 configuration before use. |
| `--ci` | Include the GitHub Actions verification workflow. Release automation stays in the upstream project. |
| `--help` | Print options and exit. |

Optional features default to off. The CLI configures routes and automation. The starter keeps its database, Redis, worker and shared dependencies. Each project receives independent local passwords and signing secrets in an ignored .env file. Do not commit it. The CLI never downloads dependencies, runs containers or creates an administrator.

## Start the generated project

```sh
cd orders-api
docker compose build api
docker compose up -d --no-build --wait
docker compose exec api node dist/seeders/seed.js
docker compose exec -T api node < test/stack.cjs
```

For a first administrator, export SEED_ADMIN_EMAIL, SEED_ADMIN_PHONE and SEED_ADMIN_PASSWORD in the shell and pass them with `docker compose exec -e SEED_ADMIN_EMAIL -e SEED_ADMIN_PHONE -e SEED_ADMIN_PASSWORD api node dist/seeders/seed.js`. Clear the variables afterward. See the generated docs/operations.md for maintenance and recovery.
