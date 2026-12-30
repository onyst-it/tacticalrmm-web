---
type: object
cluster: settings
universe: live
status: verified
verified_on: 2026-12-29
revision: 0823d96e0c0720110bc45fcf81254943d60f00c5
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

The build emits static files. CI verifies the package.

## See

- [package.json:3](../../../package.json#L3)
- [src/layouts/MainLayout.vue:279](../../../src/layouts/MainLayout.vue#L279)
- [package.json:9](../../../package.json#L9)
- [scripts/monaco.cjs:17](../../../scripts/monaco.cjs#L17)
- [scripts/check-build.cjs:7](../../../scripts/check-build.cjs#L7)
- [.github/workflows/frontend-linting.yml:34](../../../.github/workflows/frontend-linting.yml#L34)
