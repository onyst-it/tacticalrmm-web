# Tactical RMM dashboard system map

A push or merge to master approves the tested application pair for production. Force pushes and deletion of master are blocked, including for admins. Use a revert commit to undo a change. Follow the [master release process](processes/package.md) before changing packaging or deployment.

An asset row is keyed by `agent_id`. The selected detail row, checked bulk rows and visible polling range are distinct. Assets searches one endpoint's hardware. Activity queries its history.

| Question | Open |
| --- | --- |
| Fleet grid and device detail | [fleet](objects/fleet/_index.md) |
| Policy forms and application builds | [settings](objects/settings/_index.md) |
| Does an expired session reveal fleet data? | [Session guard](objects/fleet/session.md) → [backend probe](https://github.com/onyst-it/tacticalrmm/blob/master/map/objects/inventory/session.md) |
| How do touch controls affect selection? | [Mobile layout](objects/fleet/mobile.md) → [filtered selection](processes/select.md) |
| Why is a Windows record unavailable? | [Overview panel](objects/fleet/overview.md) → [server permissions](https://github.com/onyst-it/tacticalrmm/blob/master/map/objects/inventory/overview.md) → [agent report](https://github.com/onyst-it/rmmagent/blob/master/map/objects/endpoint/overview.md) |
| Which dashboard build is open? | [Package identity](objects/settings/build.md) → [application receipt](https://github.com/onyst-it/tacticalrmm/blob/master/map/objects/delivery/pair.md) |
| How does data move? | [Processes](processes/_index.md) |
| What changes with it? | [Impact routes](effects/CONTEXT.md) |
| What is verified? | [Map check](check.md) and the revision on the relevant card |
| How do I extend this? | [Map contract](CONTEXT.md) and [schema](_meta/schema.md) |

Start with one card, then follow its source link. For example, open [Filtered asset selection](objects/fleet/grid.md). [Repository instructions](../AGENTS.md) cover code changes.
