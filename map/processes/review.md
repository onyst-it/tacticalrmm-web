---
type: process
universe: live
status: verified
verified_on: 2026-12-29
revision: 0823d96e0c0720110bc45fcf81254943d60f00c5
consumes: [../objects/settings/groups.md]
produces: [../objects/settings/groups.md]
---

# Preview and apply a group

## Input → Movement → Output

A proposed group edit → The server returns affected endpoints and the dialog sends the reviewed preview back → A server-confirmed group snapshot or an error.

## Why this shape

The server is responsible for resolving conflicts.

## Steps

1. Load the group snapshot. [src/components/AgentUpdates.vue:637](../../src/components/AgentUpdates.vue#L637)
2. Submit a preview request. [src/components/AgentUpdates.vue:722](../../src/components/AgentUpdates.vue#L722)
3. Display the affected count for review. [src/components/AgentUpdates.vue:435](../../src/components/AgentUpdates.vue#L435)
4. Include the preview value in the request body. [src/components/AgentUpdates.vue:714](../../src/components/AgentUpdates.vue#L714)
5. Replace local data from the apply response. [src/components/AgentUpdates.vue:728](../../src/components/AgentUpdates.vue#L728)

## If you change this

- **Hits** Review, save and error states.
- **Does not hit** A saved group does not establish successful endpoint installation.

## Surfaces

Operator dialog and update-groups API.

## See

[Agent Updates dialog](../objects/settings/groups.md)

Start at [src/components/AgentUpdates.vue:637](../../src/components/AgentUpdates.vue#L637).
