---
type: process
universe: live
status: verified
verified_on: 2027-01-01
revision: 6d5638759d3d8b81f7347bbc34fd5f207da3346f
consumes: [../objects/settings/build.md]
produces: [../objects/settings/build.md]
---

# Build the dashboard candidate

## Input → Movement → Output

Locked dependencies and source → CI tests the UI, bundles Monaco and checks the distribution → An application candidate archive.

## Why this shape

The dashboard can compile even if editor workers are missing.

## Steps

1. Install locked dependencies. [.github/workflows/frontend-linting.yml:20](../../.github/workflows/frontend-linting.yml#L20)
2. Run Node tests. [.github/workflows/frontend-linting.yml:26](../../.github/workflows/frontend-linting.yml#L26)
3. Generate Monaco files before Quasar builds. [package.json:9](../../package.json#L9)
4. Verify the session cover, editor workers, session probe and mobile navigation in the bundle. [scripts/check-build.cjs:7](../../scripts/check-build.cjs#L7) [scripts/check-build.cjs:8](../../scripts/check-build.cjs#L8) [scripts/check-build.cjs:12](../../scripts/check-build.cjs#L12)
5. Archive the distribution without source files. [.github/workflows/frontend-linting.yml:34](../../.github/workflows/frontend-linting.yml#L34)
6. Restrict publishing to the dashboard fork and a successful master push. [.github/workflows/frontend-linting.yml:46](../../.github/workflows/frontend-linting.yml#L46)
7. Check a previous archive for the same commit or publish the commit-specific candidate. [.github/workflows/frontend-linting.yml:66](../../.github/workflows/frontend-linting.yml#L66)

## If you change this

- **Hits** Distribution contents, worker routes and packaging checks.
- **Does not hit** The site checks the tested pair before activation.

## Surfaces

Frontend CI, the master deployment service and static asset consumers.

## See

[Dashboard package](../objects/settings/build.md) and [mobile dashboard tests](../objects/fleet/mobile.md)

Start at [.github/workflows/frontend-linting.yml:20](../../.github/workflows/frontend-linting.yml#L20).
