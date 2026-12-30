---
type: object
cluster: fleet
universe: live
status: verified
verified_on: 2026-12-29
revision: 0823d96e0c0720110bc45fcf81254943d60f00c5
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

- [src/components/AgentTable.vue:18](../../../src/components/AgentTable.vue#L18)
- [src/components/AgentTable.vue:291](../../../src/components/AgentTable.vue#L291)
- [src/components/AgentTable.vue:475](../../../src/components/AgentTable.vue#L475)
- [src/components/AgentTable.vue:490](../../../src/components/AgentTable.vue#L490)
- [src/utils/agentColumnFilters.js:228](../../../src/utils/agentColumnFilters.js#L228)
