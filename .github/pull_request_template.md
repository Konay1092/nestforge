## Purpose

What changes for users, and why? Link any related issue.

## Verification

List the commands run and their results. Describe any checks skipped.

## Compatibility and rollout

Mention changed permissions, API contracts, defaults, migrations, configuration and rollback steps where relevant.

## Review checklist

- [ ] I ran the applicable checks in CONTRIBUTING.md.
- [ ] I covered the changed behavior and relevant failure cases.
- [ ] I updated documentation and release notes where needed.
- [ ] I checked the diff for secrets, personal data and generated files.

## Security and test evidence

- [ ] I included regression tests for fixes and checked applicable failure or access-denied cases.
- [ ] I verified database query changes against disposable PostgreSQL, including pagination where relevant, or explained any missing coverage above.
- [ ] I described any new dependencies, install scripts, outbound requests, credential use or workflow permissions.
- [ ] I pinned any new or updated external Actions to verified full commit SHAs.

Mark unrelated items N/A. For suspected vulnerabilities, stop and follow [private reporting](https://github.com/Konay1092/nestforge/security/advisories/new) instead of posting exploit details here.
