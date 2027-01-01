---
type: object
cluster: fleet
universe: live
status: verified
verified_on: 2027-01-01
revision: 10b14bed8c6c9fc47ebe705f16b2c7110da53448
entity: src/composables/visibleAgentStatus.js
---

# Visible status and battery

`useVisibleAgentStatus` refreshes telemetry and `BatteryStatusCell` renders power state.

## Why this shape

Polling a bounded viewport keeps the grid responsive. Dynamic filters can hide a device until it is sampled again.

## Shape

The request uses agent IDs. The store merges returned statuses. The cell handles UPS and virtual-machine cases separately.

## Connected to

Joins the virtual scroll range to rows and battery metadata.

## If you change this

- **Hits** Online filters, battery icons and stale response behavior.
- **Does not hit** A polling interval cannot guarantee equipment sampling frequency.

## Surfaces

The composable reads the live API. The grid and accessible labels render results.

## See

- [src/composables/visibleAgentStatus.js:14](../../../src/composables/visibleAgentStatus.js#L14)
- [src/composables/visibleAgentStatus.js:24](../../../src/composables/visibleAgentStatus.js#L24)
- [src/composables/visibleAgentStatus.js:45](../../../src/composables/visibleAgentStatus.js#L45)
- [src/store/index.js:143](../../../src/store/index.js#L143)
- [src/components/agents/BatteryStatusCell.vue:100](../../../src/components/agents/BatteryStatusCell.vue#L100)
- [src/components/agents/BatteryStatusCell.vue:110](../../../src/components/agents/BatteryStatusCell.vue#L110)
