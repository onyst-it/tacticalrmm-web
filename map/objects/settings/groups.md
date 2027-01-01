---
type: object
cluster: settings
universe: live
status: verified
verified_on: 2027-01-01
revision: 10b14bed8c6c9fc47ebe705f16b2c7110da53448
entity: src/components/FileBar.vue
---

# Agent Updates dialog

`AgentUpdates` requests a server preview before applying an update group change.

## Why this shape

Membership and installed versions can change between editing and saving.

## Shape

The dialog uses the update-groups endpoint for reads, preview and apply. It sends the preview value back with the proposed changes.

## Connected to

Joins server snapshots and operator choices to a review dialog.

## If you change this

- **Hits** Group priority display, rollback confirmation and preview refresh.
- **Does not hit** The dashboard does not select the executable to download.

## Surfaces

The File menu opens the dialog. The API resolves effective targets.

## See

- [src/components/FileBar.vue:235](../../../src/components/FileBar.vue#L235)
- [src/components/AgentUpdates.vue:530](../../../src/components/AgentUpdates.vue#L530)
- [src/components/AgentUpdates.vue:714](../../../src/components/AgentUpdates.vue#L714)
- [src/components/AgentUpdates.vue:722](../../../src/components/AgentUpdates.vue#L722)
- [src/components/AgentUpdates.vue:728](../../../src/components/AgentUpdates.vue#L728)
