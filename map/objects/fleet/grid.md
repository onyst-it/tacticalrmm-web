---
type: object
cluster: fleet
universe: live
status: verified
verified_on: 2027-01-01
revision: 10b14bed8c6c9fc47ebe705f16b2c7110da53448
entity: src/components/AgentTable.vue
---

# Filtered asset selection

`AgentTable` keeps checked rows separate from the open detail row.

## Why this shape

The header must select all matches even when only some are visible.

## Shape

Compiled column predicates and search narrow the row set. The header uses filtered, sorted rows and the checked set is intersected by agent ID.

## Connected to

Joins Quasar row identity to the bulk selection store.

## If you change this

- **Hits** Search, column filters, selection counts and batch targets.
- **Does not hit** Changing the visible scroll range alone must not shrink the bulk set.

## Surfaces

Operators check rows. The watcher publishes matching IDs.

## See

- [src/components/AgentTable.vue:65](../../../src/components/AgentTable.vue#L65)
- [src/components/AgentTable.vue:421](../../../src/components/AgentTable.vue#L421)
- [src/components/AgentTable.vue:614](../../../src/components/AgentTable.vue#L614)
- [src/components/AgentTable.vue:629](../../../src/components/AgentTable.vue#L629)
- [src/utils/agentColumnFilters.js:228](../../../src/utils/agentColumnFilters.js#L228)
