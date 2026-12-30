# Tactical RMM dashboard system map

An asset row is keyed by `agent_id`. The selected detail row, checked bulk rows and visible polling range are distinct. Assets searches one endpoint's hardware. Activity queries its history.

| Question | Open |
| --- | --- |
| Fleet grid and device detail | [fleet](objects/fleet/_index.md) |
| Policy forms and application builds | [settings](objects/settings/_index.md) |
| How does data move? | [Processes](processes/_index.md) |
| What changes with it? | [Impact routes](effects/CONTEXT.md) |
| What is verified? | [Map check](check.md) and the revision on the relevant card |
| How do I extend this? | [Map contract](CONTEXT.md) and [schema](_meta/schema.md) |

Start with one card, then follow its source link. For example, open [Filtered asset selection](objects/fleet/grid.md). [Repository instructions](../AGENTS.md) cover code changes.
