---
type: object
cluster: fleet
universe: live
status: verified
verified_on: 2027-01-01
revision: 10b14bed8c6c9fc47ebe705f16b2c7110da53448
entity: src/views/DashboardView.vue
---

# Bulk action targets

`BulkAssetActions` takes a snapshot of the selected endpoints.

## Why this shape

A confirmation dialog needs stable target identities while the table is refreshing.

## Shape

The component resolves stored IDs into rows and builds a target list. Site and alert edits use the bulk edit API.

## Connected to

Consumes the same ID set the table watcher maintains.

## If you change this

- **Hits** Selected count, confirmation and edit payload.
- **Does not hit** A site edit does not use the reboot or delete path.

## Surfaces

The dashboard opens the dialog. API handlers validate requests.

## See

- [src/views/DashboardView.vue:290](../../../src/views/DashboardView.vue#L290)
- [src/components/BulkAssetActions.vue:202](../../../src/components/BulkAssetActions.vue#L202)
- [src/components/BulkAssetActions.vue:234](../../../src/components/BulkAssetActions.vue#L234)
- [src/components/BulkAssetActions.vue:285](../../../src/components/BulkAssetActions.vue#L285)
- [src/store/index.js:78](../../../src/store/index.js#L78)
