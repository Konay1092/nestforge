# Contributing to NestForge

Small, reviewable changes are welcome. Open a feature request before a large API or schema change so maintainers can discuss compatibility. Use [private reporting](SECURITY.md) for security issues.

## Find a first contribution

Choose an [open good first issue](https://github.com/Konay1092/nestforge/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22) or browse the [roadmap](ROADMAP.md). Check recent comments, then describe your approach before starting. Include `Closes #<issue-number>` in your pull request when it fully addresses the issue. If setup is the hard part, tell us which [tutorial step](docs/onboarding.md) blocked you.

## Prepare a checkout

1. Fork the repository, clone your fork and create a topic branch from the default branch.
2. Use the latest Node 22 patch (22.22.3 minimum) and npm. See the [CLI guide](docs/cli.md) for other supported versions. Run `npm ci`, then `npm run verify`. That command runs lint, compilation, unit tests, HTTP smoke tests and generator tests without an external database.
3. To exercise your own changes, run `node /path/to/your/checkout/cli/create.cjs trail-api --yes --port 4100 --swagger` from a temporary parent directory. Continue from [step 2](docs/onboarding.md#2-start-the-stack-and-verify-it) inside trail-api. Use a dedicated database and Redis prefix. Keep all secrets in ignored local files or shell variables.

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

## Review and merge policy

All changes to main go through a pull request. @Konay1092 owns review across the repository, including workflows and ownership changes. External contributions require maintainer review. A passing build or permission to run CI does not grant merge approval.

1. Before approving a fork run, inspect the latest commit and the entire diff. Check workflow permissions, package and lockfile changes, install scripts, Docker builds, tests and any other code the runner executes. Decline unexplained access to credentials, external services or privileged runners. Never run untrusted code with production credentials.
2. Contributors must include regression coverage for fixes and run the applicable checks above. For query changes, test the actual PostgreSQL results and pagination with synthetic data. Document skipped checks and arrange equivalent CI coverage before merging.
3. Review authentication, authorization and sensitive data handling. Pin external Actions to full commit SHAs verified against the upstream release. Report suspected vulnerabilities privately using [SECURITY.md](SECURITY.md).
4. Recheck new commits after review. Resolve feedback and require both GitHub Actions checks (`verify` and `stack`) on the current revision. Only the maintainer should merge. For maintainer-authored changes, perform the same checklist and wait for CI.
