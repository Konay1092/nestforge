# Preparing a release

The API package and standalone generator remain private in npm metadata. The delivery workflow prepares a GitHub draft. Maintainers decide when to publish it. No npm publish, registry push or server deployment is configured.

## Before the first public release

- Confirm the upstream attribution and review third-party licensing, including the ua-parser-js dependency flagged in the [audit](phase-1-audit.md). Check project name availability before public distribution.
- Choose the canonical repository and enable private vulnerability reporting or provide a verified private security contact. Confirm Actions is enabled and the draft job can write releases. Protect the default branch and release tags so only maintainers can release reviewed commits.
- Validate the workflow on GitHub and require both verification and stack checks for merges. Review a clean source tree and exclude secrets, local logs and generated applications.

## Build and inspect

1. Align the version in package.json, package-lock.json, src/openapi.ts and the example archive in docs/cli.md. Add a matching version heading in CHANGELOG.md. Document compatibility changes and migration recovery.
2. Run `npm ci`, `npm run verify` and the database and container checks in [CONTRIBUTING.md](../CONTRIBUTING.md). Only run migration rollback against disposable data.
3. Run `npm run release:pack`. Inspect artifacts/RELEASE.md, the tarball contents and SHA256SUMS. Verify checksums from inside artifacts. The archive includes a JSON snapshot of the application sources. Review that snapshot before sharing.
4. Install the candidate archive in an empty directory as described in the [CLI guide](cli.md). Generate a project, run `npm ci` and `npm run verify` in it, then smoke test the stack.

## Delivery and recovery

After approval, a maintainer can push a reviewed tag matching the package version with a leading v. A tag such as v0.1.0-rc.1 runs CI and then creates a draft prerelease with the archive and checksum. Other matching versions without a hyphen create regular drafts. The draft job uses the repository token only for the release step. Review the commit, notes and attachments before publication.

A failed check blocks draft creation. Fix the issue and prepare a new candidate. If a draft already exists, inspect it before rerunning the workflow. Never repoint a public release tag. For a defective published release, communicate the affected versions, direct users to a known working version, and ship a corrected version. Follow the [operations guide](operations.md) for database recovery.
