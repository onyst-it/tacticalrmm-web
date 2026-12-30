---
type: object
cluster: fleet
universe: live
status: verified
verified_on: 2026-12-29
revision: 0823d96e0c0720110bc45fcf81254943d60f00c5
entity: src/components/agents/SummaryTab.vue
---

# Recent and full activity

`AssetActivity` presents recent events and a paged archive.

## Why this shape

The initial summary and a longer historical query have different costs.

## Shape

Archive requests include a day window, event kind and cursor. The next link supplies the following cursor.

## Connected to

The Summary tab supplies the device identity. The backend owns retention.

## If you change this

- **Hits** Archive filtering, pagination and recent event refresh.
- **Does not hit** Changing visible days cannot create historical records.

## Surfaces

The operator chooses a window. The API returns authorized events.

## See

- [src/components/agents/SummaryTab.vue:254](../../../src/components/agents/SummaryTab.vue#L254)
- [src/components/agents/AssetActivity.vue:192](../../../src/components/agents/AssetActivity.vue#L192)
- [src/components/agents/AssetActivity.vue:245](../../../src/components/agents/AssetActivity.vue#L245)
- [src/components/agents/AssetActivity.vue:255](../../../src/components/agents/AssetActivity.vue#L255)
- [src/components/agents/AssetActivity.vue:264](../../../src/components/agents/AssetActivity.vue#L264)
