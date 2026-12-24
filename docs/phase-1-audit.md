# NestForge Phase 1 audit

> Historical snapshot. Phase 2 replaced synchronization with versioned migrations and added Compose, Redis, BullMQ, probes and Swagger. See the [current guide](operations.md).

Scope covers the supplied source tree, dependency manifests, configuration, seeders, HTTP controllers and local tests. This workspace arrived without Git history. No external accounts, deployed databases or historical commits were inspected.

## Existing installations need attention

- The original seeders contained an SMTP credential and a fixed administrator password. Have the account owner revoke the mail credential, rotate affected admin passwords and invalidate old sessions. Check any previously shared copies and history. The new seeders deliberately leave existing records alone.
- Password changes and resets previously saved the supplied value directly. The entity hashing hook runs only on insert. Arrange password resets for affected accounts. Treat old database copies, request logs and activity records as sensitive. Follow your retention and incident response procedures.
- Existing SQL logs and activity metadata may contain credentials or request data. This release stops logging new request bodies, query strings in activity URLs and routine SQL queries. It does not scrub past records.

## Changes and compatibility

| Area | Result |
| --- | --- |
| Project identity | Package and lockfile use `nestforge`. The welcome text, logger fallback and new email defaults use NestForge. The package remains private. |
| Runtime | TypeORM moved to runtime dependencies. dotenv is explicit. Removed unused helpers and redundant type packages. Lint checks no longer edit files. |
| Authentication | Startup requires two distinct JWT secrets of at least 32 characters and a bcrypt cost of 10–15, default 12. Banned users are rejected during login, bearer validation and refresh. New refresh records follow the signed expiry. |
| Password changes | Password replacement and refresh revocation share a transaction. Reset verification binds a token to a specific database record. Redemption consumes it once before its original code expiry. Older outstanding reset tokens must be requested again. Existing access tokens can remain valid until expiry. |
| Settings and errors | SMTP responses omit the password. Omitting it on update preserves the stored value. Database conflicts return a generic 409 without the conflicting value. Unexpected errors no longer return raw exception messages. |
| Database | Schema synchronization requires both development mode and an explicit opt-in. Clear operations target mapped tables in a single statement without disabling foreign keys. Existing entity definitions and route paths are unchanged. |

No migration is required for these code changes. Back up any existing database and validate the new configuration in staging first. Keep automatic synchronization disabled. For recovery, use a known safe build and restore data only from a verified backup if needed. Never restore the embedded credentials or unprotected password writes.

## Remaining work before release

1. Add a reviewed baseline migration and test upgrades and rollback on a database copy. Align user creation validation with required phone and role columns. Test combined search and ban filters.
2. Review storage of SMTP credentials, OTP codes and refresh tokens, which still use directly readable database values. Review OTP concurrency, authorization across roles, upload limits and file ownership. Add tests for denied actions, concurrent requests and expired codes.
3. Review dependency updates and licenses before distribution. The installed `ua-parser-js` 2.0.5 package declares `AGPL-3.0-or-later`. Review its use or select a suitable replacement. Project and package name availability have not been checked.
4. Add CI, deployment instructions and API documentation. No published CLI, Docker setup or automated release is included in this phase.

## Verification

Local checks used Node 22, npm 10 and PostgreSQL 14. The build, strict lint, configuration tests, HTTP welcome tests and PostgreSQL account lifecycle suite passed. Database checks covered optional and repeatable seeding, login, password changes, reset-token purpose and reuse, refresh revocation and SMTP privacy. A separate run checked cleanup refusal, confirmed cleanup and reseeding on a disposable cluster. No real SMTP or S3 requests were made. These checks do not constitute a full security assessment.
