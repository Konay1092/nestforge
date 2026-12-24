# Dependency review for v0.1.0-rc.1

This review covers the npm lockfile and the local generator archive. The project retains the original [MIT license](../LICENSE) and Arkar Min (Kei) attribution. Third-party packages retain their own terms. This is a metadata and notice review, not a legal opinion or trademark clearance.

## Scope and findings

[The inventory](dependency-licenses.csv) counts lockfile installation paths, including optional and platform-specific packages. There are 433 runtime and 699 development-only entries, excluding the root project. Repeated versions at different paths are counted separately.

| Group | Findings |
| --- | --- |
| Runtime | 285 MIT including four manually checked entries, 110 Apache-2.0, 23 ISC, 8 BSD, 3 BlueOak-1.0.0, one each of PSF-2.0, MIT-0, 0BSD and MIT AND BSD-3-Clause. |
| Development only | MIT, Apache-2.0, ISC, BSD, Python-2.0, Unlicense, BlueOak-1.0.0 and compound expressions. caniuse-lite 1.0.30001741 declares CC-BY-4.0. Retain attribution if redistributing its data. |
| Missing metadata | Reviewed MIT notices in busboy 1.6.0, passport-strategy 1.0.0 and streamsearch 1.1.0 (LICENSE), pause 0.0.1 (Readme.md), and exit 0.1.2 (LICENSE-MIT). |
| Parser | Replaced ua-parser-js 2.0.5 (AGPL-3.0-or-later) with 1.0.42. The installed license.md and [registry metadata](https://registry.npmjs.org/ua-parser-js/1.0.42) identify MIT. Keep the version pinned pending review of any major upgrade. |

The generator ships the template sources, lockfile, license, package metadata and instructions. It omits node_modules, credentials and container layers. No GPL or AGPL declaration remains in this lockfile. Before distributing a built container, review the base image and installed dependencies separately and preserve applicable license texts, attribution and NOTICE files. Rescan after dependency changes.

## Project identity

The canonical source is [Konay1092/nestforge](https://github.com/Konay1092/nestforge). Other projects include [a NestJS boilerplate](https://github.com/hhsadiq/NestForge) and [a Rust framework](https://github.com/vernonthedev/nestforge). The [nestforge npm name](https://www.npmjs.com/package/nestforge) is taken. The create-nestforge-app registry lookup returned 404 at review time. That does not reserve a name or establish publishing rights. Use the owner-qualified GitHub release and its local archive. Both npm manifests remain private.
