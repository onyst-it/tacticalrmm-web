---
type: object
cluster: fleet
universe: live
status: verified
verified_on: 2027-01-01
revision: 10b14bed8c6c9fc47ebe705f16b2c7110da53448
entity: src/components/agents/SummaryTab.vue
---

# Windows security panel

`WindowsOverview` renders report data and per-volume coverage on the device Summary tab.

## Why this shape

Missing recovery records and missing permission to access them mean different things.

## Shape

The component checks password and recovery permissions independently. It shows rotation readiness and the last report separately from access. Manual entry and initialization require separate write authority. It clears transient display state on loss of access, refresh failure or unmount.

## Connected to

Settings → Permissions Manager → Windows Overview exposes two independent checks. One TRMM role may include both. Super User includes both automatically. The server still verifies every read and controls the availability of records.

## If you change this

- **Hits** Coverage messages, session-dependent controls and cleanup.
- **Does not hit** A visible action alone cannot confirm a recovery record exists.

## Surfaces

The current operator session reads status. Use synthetic values in tests.

## See

- [src/components/agents/SummaryTab.vue:244](../../../src/components/agents/SummaryTab.vue#L244)
- [src/components/accounts/RolesForm.vue:156](../../../src/components/accounts/RolesForm.vue#L156)
- [src/components/accounts/RolesForm.vue:167](../../../src/components/accounts/RolesForm.vue#L167)
- [src/utils/overviewAccess.js:3](../../../src/utils/overviewAccess.js#L3)
- [src/components/agents/WindowsOverview.vue:294](../../../src/components/agents/WindowsOverview.vue#L294)
- [src/components/agents/WindowsOverview.vue:337](../../../src/components/agents/WindowsOverview.vue#L337)
- [src/utils/recoveryCoverage.js:9](../../../src/utils/recoveryCoverage.js#L9)
- [src/components/agents/WindowsOverview.vue:504](../../../src/components/agents/WindowsOverview.vue#L504)
