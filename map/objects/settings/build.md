---
type: object
cluster: settings
universe: live
status: verified
verified_on: 2027-01-01
revision: 1b59776a0e359dae92bc3410b0e7b84d786c2e05
entity: package.json
---

# Dashboard package

The Quasar build includes independent Monaco workers and a four-part display version.

## Why this shape

Editor workers must remain reachable from the same package that references them.

## Shape

Package metadata supplies the release number. The build generates worker files and verifies the distribution before archiving. Static checks require the session cover, probe, deadline marker and compact navigation. Run the [browser scenarios](../fleet/mobile.md) to check behavior.

## Connected to

The UI combines `version` and `onystRevision` for the display version. The [backend receipt](https://github.com/onyst-it/tacticalrmm/blob/master/map/objects/delivery/pair.md) identifies the dashboard by the entry script in the archive. Check both when a browser appears to be running an older release.

## If you change this

- **Hits** Build output, editor assets, display version and downstream path review.
- **Does not hit** The dashboard version does not select the runtime agent release.

## Surfaces

CI verifies the static bundle before publishing a master candidate. The independent backend release service pairs it with the current API, skips unchanged bytes and checks the site before activation. Confirm each served editor worker. A changed worker path may require a reviewed gateway update.

For a stale dashboard, compare the entry script in the candidate HTML, the served document and the browser network log. Test both the root URL and a direct login navigation. Check that the HTML response uses `Cache-Control: private, no-store` and retains its security headers. Hashed assets can be cached separately. Use the [session scenarios](../fleet/session.md) to confirm a rejected session never opens the inventory view.

## See

- [.github/workflows/frontend-linting.yml:61](../../../.github/workflows/frontend-linting.yml#L61)
- [package.json:3](../../../package.json#L3)
- [package.json:4](../../../package.json#L4)
- [src/layouts/MainLayout.vue:290](../../../src/layouts/MainLayout.vue#L290)
- [package.json:9](../../../package.json#L9)
- [scripts/monaco.cjs:17](../../../scripts/monaco.cjs#L17)
- [scripts/check-build.cjs:7](../../../scripts/check-build.cjs#L7)
- [scripts/check-build.cjs:8](../../../scripts/check-build.cjs#L8)
- [scripts/check-build.cjs:12](../../../scripts/check-build.cjs#L12)
- [.github/workflows/frontend-linting.yml:34](../../../.github/workflows/frontend-linting.yml#L34)
