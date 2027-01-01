---
type: process
universe: live
status: verified
verified_on: 2027-01-01
revision: 10b14bed8c6c9fc47ebe705f16b2c7110da53448
consumes: [../objects/fleet/grid.md]
produces: [../objects/fleet/bulk.md]
---

# Select all matching assets

## Input → Movement → Output

Search text, predicates and checked rows → The table intersects matching IDs and the dialog snapshots them → Reviewed targets for a bulk edit.

## Why this shape

The filtered set can be larger than the viewport.

## Steps

1. Compile column rules and combine them with search. [src/components/AgentTable.vue:629](../../src/components/AgentTable.vue#L629)
2. Resolve matching rows independently of virtual scrolling. [src/components/AgentTable.vue:614](../../src/components/AgentTable.vue#L614)
3. Toggle the complete matched set. [src/components/AgentTable.vue:421](../../src/components/AgentTable.vue#L421)
4. Drop excluded IDs and commit the filtered selection. [src/components/AgentTable.vue:586](../../src/components/AgentTable.vue#L586)
5. Snapshot targets for the dialog. [src/components/BulkAssetActions.vue:234](../../src/components/BulkAssetActions.vue#L234)
6. Use those IDs for an authorized edit. [src/components/BulkAssetActions.vue:285](../../src/components/BulkAssetActions.vue#L285)

## If you change this

- **Hits** Grid, selection store and confirmation counts.
- **Does not hit** No change to the selected device detail tab is required.

## Surfaces

Asset table, Vuex store and bulk action dialog.

## See

[Filtered asset selection](../objects/fleet/grid.md), [Bulk action targets](../objects/fleet/bulk.md)

Start at [src/components/AgentTable.vue:629](../../src/components/AgentTable.vue#L629).
