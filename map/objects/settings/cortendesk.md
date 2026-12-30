---
type: object
cluster: settings
universe: live
status: verified
verified_on: 2026-12-29
revision: 0823d96e0c0720110bc45fcf81254943d60f00c5
entity: src/components/automation/AutomationManager.vue
---

# CortenDesk policy form

`CortenDeskDeployment` is opened by Automation Manager.

## Why this shape

A configuration may exist with no assigned policies.

## Shape

The dialog binds policy IDs and reads and saves the deployment configuration through a dedicated endpoint.

## Connected to

Policy membership is evaluated by the backend.

## If you change this

- **Hits** Automation Manager, form validation and payload fields.
- **Does not hit** Editing these settings does not establish a device link.

## Surfaces

Operators submit settings. The backend returns the saved state.

## See

- [src/components/automation/AutomationManager.vue:425](../../../src/components/automation/AutomationManager.vue#L425)
- [src/components/automation/modals/CortenDeskDeployment.vue:16](../../../src/components/automation/modals/CortenDeskDeployment.vue#L16)
- [src/components/automation/modals/CortenDeskDeployment.vue:146](../../../src/components/automation/modals/CortenDeskDeployment.vue#L146)
- [src/components/automation/modals/CortenDeskDeployment.vue:194](../../../src/components/automation/modals/CortenDeskDeployment.vue#L194)
- [src/components/automation/modals/CortenDeskDeployment.vue:209](../../../src/components/automation/modals/CortenDeskDeployment.vue#L209)
