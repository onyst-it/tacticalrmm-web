---
type: object
cluster: fleet
universe: live
status: verified
verified_on: 2026-12-29
revision: 0823d96e0c0720110bc45fcf81254943d60f00c5
entity: src/components/agents/AssetsTab.vue
---

# Hardware detail search

Assets uses `searchAssetDetails` to narrow hardware sections on one endpoint.

## Why this shape

Rows must match every search term before section counts are computed.

## Shape

The helper filters each group, removes empty results and computes counts. Clearing the query restores the original groups.

## Connected to

Connects a device inventory and the Assets tab query.

## If you change this

- **Hits** Subtab visibility, row matches and counters.
- **Does not hit** This search leaves the fleet grid filters alone.

## Surfaces

The asset detail component passes inventory to a pure search helper.

## See

- [src/components/agents/AssetsTab.vue:87](../../../src/components/agents/AssetsTab.vue#L87)
- [src/utils/assetDetailsSearch.js:55](../../../src/utils/assetDetailsSearch.js#L55)
- [src/utils/assetDetailsSearch.js:63](../../../src/utils/assetDetailsSearch.js#L63)
- [src/utils/assetDetailsSearch.js:69](../../../src/utils/assetDetailsSearch.js#L69)
