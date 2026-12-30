---
type: object
cluster: fleet
universe: live
status: verified
verified_on: 2026-12-29
revision: 0823d96e0c0720110bc45fcf81254943d60f00c5
entity: src/components/agents/SummaryTab.vue
---

# Windows security panel

`WindowsOverview` renders report data and per-volume coverage on the device Summary tab.

## Why this shape

Missing recovery records and missing permission to access them mean different things.

## Shape

The component reads a scoped status response, derives coverage and clears transient values on unmount.

## Connected to

The Overview panel combines report and access state. The custom field editor is separate.

## If you change this

- **Hits** Coverage messages, session-dependent controls and cleanup.
- **Does not hit** A visible action alone cannot confirm a recovery record exists.

## Surfaces

The current operator session reads status. Use synthetic values in tests.

## See

- [src/components/agents/SummaryTab.vue:244](../../../src/components/agents/SummaryTab.vue#L244)
- [src/components/agents/WindowsOverview.vue:271](../../../src/components/agents/WindowsOverview.vue#L271)
- [src/components/agents/WindowsOverview.vue:327](../../../src/components/agents/WindowsOverview.vue#L327)
- [src/utils/recoveryCoverage.js:9](../../../src/utils/recoveryCoverage.js#L9)
- [src/components/agents/WindowsOverview.vue:473](../../../src/components/agents/WindowsOverview.vue#L473)
