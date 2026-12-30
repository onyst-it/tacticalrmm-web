---
type: process
universe: live
status: verified
verified_on: 2026-12-29
revision: 0823d96e0c0720110bc45fcf81254943d60f00c5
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
4. Check each expected worker file. [scripts/check-build.cjs:7](../../scripts/check-build.cjs#L7)
5. Archive the distribution without source files. [.github/workflows/frontend-linting.yml:34](../../.github/workflows/frontend-linting.yml#L34)

## If you change this

- **Hits** Distribution contents, worker routes and packaging checks.
- **Does not hit** Candidate creation does not activate a dashboard.

## Surfaces

Frontend CI and static asset consumers.

## See

[Dashboard package](../objects/settings/build.md)

Start at [.github/workflows/frontend-linting.yml:20](../../.github/workflows/frontend-linting.yml#L20).
