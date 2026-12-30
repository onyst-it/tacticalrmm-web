---
type: object
cluster: settings
universe: live
status: verified
verified_on: 2026-12-29
revision: 0823d96e0c0720110bc45fcf81254943d60f00c5
entity: src/components/modals/coresettings/CustomFieldsForm.vue
---

# Custom field permissions

`CustomFieldsForm` exposes the agent writeback opt-in on a field definition.

## Why this shape

Only the agent model should send an enabled flag.

## Shape

A new definition defaults to disabled. Submission checks the model and sends a boolean.

## Connected to

The API owns enforcement. An operator edits the field definition.

## If you change this

- **Hits** Field setup and the opt-in sent on save.
- **Does not hit** The form cannot authorize protected values through generic fields.

## Surfaces

The settings modal creates or updates definitions.

## See

- [src/components/modals/coresettings/CustomFieldsForm.vue:153](../../../src/components/modals/coresettings/CustomFieldsForm.vue#L153)
- [src/components/modals/coresettings/CustomFieldsForm.vue:192](../../../src/components/modals/coresettings/CustomFieldsForm.vue#L192)
- [src/components/modals/coresettings/CustomFieldsForm.vue:232](../../../src/components/modals/coresettings/CustomFieldsForm.vue#L232)
- [src/components/modals/coresettings/CustomFieldsForm.vue:239](../../../src/components/modals/coresettings/CustomFieldsForm.vue#L239)
