# NestForge roadmap

Our next goal is a repeatable first run on a clean machine. A developer should be able to generate an app, sign in, verify a worker job and recover from a failed setup using only the published instructions.

[Current prerelease](https://github.com/Konay1092/nestforge/releases/tag/v0.1.0-rc.1) · [Open issues](https://github.com/Konay1092/nestforge/issues) · [Suggest a change](https://github.com/Konay1092/nestforge/issues/new?template=feature.yml)

## Now · Validate the release candidate

| Work | Who can help | Done when |
| --- | --- | --- |
| [#1 CLI port boundaries](https://github.com/Konay1092/nestforge/issues/1) | First contribution, Node tests | Both valid endpoints and invalid inputs are tested without binding ports. |
| [#2 PowerShell onboarding](https://github.com/Konay1092/nestforge/issues/2) | First contribution, Windows users | A Windows developer verifies the documented path to a ready API and clean shutdown. |
| [#3 Search and ban status](https://github.com/Konay1092/nestforge/issues/3) | TypeORM and PostgreSQL contributors | Combined filters return the correct records and totals for both ban states. |
| [Hosted verification](https://github.com/Konay1092/nestforge/actions) | Maintainers | A clean run exercises both CI jobs, including generated-project and stack checks. |
| [First-run feedback](docs/onboarding.md) | Anyone testing the CLI | A developer outside the maintainer team reports the result, and reproducible blockers have a linked issue. |

## Next · Prepare a stable release

- Align required user creation fields with PostgreSQL constraints. Cover missing values and valid users in HTTP tests.
- Exercise the baseline migration against a restored pre-migration schema. Document what to do when schema drift is detected.
- Review credential storage, concurrent one-time code redemption and upload ownership privately. Publish safe remediation guidance through the [security process](SECURITY.md).
- Rebuild the CLI from a clean checkout and test its checksum and generated app against the release checklist.

## Later · Explore with users

Evaluate an independently deployable worker and a smaller project preset without queues. For either proposal, describe a workload that needs it, the operational cost and how health checks would behave. These are discussion topics without delivery dates.

## How priorities change

Comment on an issue before starting, or [open a proposal](https://github.com/Konay1092/nestforge/issues/new?template=feature.yml) with a concrete use case. Maintainers use reports from real projects, compatibility risk and test coverage to choose the next work. Issue threads track current status. At each release, move shipped work into the [changelog](CHANGELOG.md) and revisit open priorities.
