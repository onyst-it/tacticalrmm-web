---
type: process
universe: live
status: verified
verified_on: 2026-12-29
revision: 0823d96e0c0720110bc45fcf81254943d60f00c5
consumes: [../objects/fleet/grid.md]
produces: [../objects/fleet/power.md]
---

# Refresh the visible fleet

## Input → Movement → Output

A visible row range and filter state → The composable fetches a bounded set and merges changed status → Updated grid cells without a full page refresh.

## Why this shape

Filtered-out endpoints must be able to rejoin dynamic filters.

## Steps

1. Skip overlapping requests and hidden documents. [src/composables/visibleAgentStatus.js:15](../../src/composables/visibleAgentStatus.js#L15)
2. Sample excluded endpoints when a live filter is active. [src/composables/visibleAgentStatus.js:24](../../src/composables/visibleAgentStatus.js#L24)
3. Fetch status for the selected IDs. [src/composables/visibleAgentStatus.js:45](../../src/composables/visibleAgentStatus.js#L45)
4. Commit returned telemetry to the store. [src/composables/visibleAgentStatus.js:55](../../src/composables/visibleAgentStatus.js#L55)
5. Run the recurring poll while mounted. [src/composables/visibleAgentStatus.js:70](../../src/composables/visibleAgentStatus.js#L70)
6. Clear timers and abort on unmount. [src/composables/visibleAgentStatus.js:73](../../src/composables/visibleAgentStatus.js#L73)

## If you change this

- **Hits** Availability, battery display and dynamic filter membership.
- **Does not hit** This does not reload full hardware inventory.

## Surfaces

Grid lifecycle, composable and Vuex mutation.

## See

[Filtered asset selection](../objects/fleet/grid.md), [Visible status and battery](../objects/fleet/power.md)

Start at [src/composables/visibleAgentStatus.js:15](../../src/composables/visibleAgentStatus.js#L15).
