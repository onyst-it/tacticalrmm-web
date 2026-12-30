---
type: object
cluster: settings
universe: live
status: verified
verified_on: 2026-12-30
revision: 9c309c3d1dfa842d9e63fa42caccb51853322975
entity: package.json
---

# Dashboard package

The Quasar build includes independent Monaco workers and a four-part display version.

## Why this shape

Editor workers must remain reachable from the same package that references them.

## Shape

Package metadata supplies the release number. The build generates worker files and verifies the distribution before archiving.

## Connected to

Connects Monaco entry points, worker names and the CI archive.

## If you change this

- **Hits** Build output, editor assets, display version and downstream path review.
- **Does not hit** The dashboard version does not select the runtime agent release.

## Surfaces

CI verifies the static bundle before publishing a master candidate. The independent backend release service pairs it with the current API, skips unchanged bytes and checks the site before activation. Confirm each served editor worker. A changed worker path may require a reviewed gateway update.

## See

- [.github/workflows/frontend-linting.yml:61](../../../.github/workflows/frontend-linting.yml#L61)
- [package.json:3](../../../package.json#L3)
- [src/layouts/MainLayout.vue:279](../../../src/layouts/MainLayout.vue#L279)
- [package.json:9](../../../package.json#L9)
- [scripts/monaco.cjs:17](../../../scripts/monaco.cjs#L17)
- [scripts/check-build.cjs:7](../../../scripts/check-build.cjs#L7)
- [.github/workflows/frontend-linting.yml:34](../../../.github/workflows/frontend-linting.yml#L34)
