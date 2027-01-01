# Change impact for the Tactical RMM dashboard

## Inputs

- Working input is the proposed change and the matching row below.
- Reference inputs are `../AGENTS.md` and `../processes/_index.md`.

## Process

1. Open the most relevant row. Read its first card and check its source before expanding to neighbors.
2. Compare **Hits** with **Does not hit**. Check callers in both directions and test the relevant boundary. The last column is a starting point, including suggested cases where UI or integration coverage is needed.

| Change | Cards to open | Focused check |
| --- | --- | --- |
| Change session or login behavior | [Dashboard session](../objects/fleet/session.md) | [check-session-mobile.cjs](../../scripts/check-session-mobile.cjs) and backend expiry tests |
| Change phone and tablet layouts | [Mobile dashboard](../objects/fleet/mobile.md) and [filtered selection](../objects/fleet/grid.md) | [check-session-mobile.cjs](../../scripts/check-session-mobile.cjs) on the built dashboard |
| Change column filtering or Select All | [Filtered asset selection](../objects/fleet/grid.md) → [Select all matching assets](../processes/select.md) → [Bulk action targets](../objects/fleet/bulk.md) | [agentColumnFilters.test.mjs](../../test/agentColumnFilters.test.mjs) |
| Change the power cell or polling | [Visible status and battery](../objects/fleet/power.md) → [Refresh the visible fleet](../processes/poll.md) → [Filtered asset selection](../objects/fleet/grid.md) | Check a synthetic UPS, an excluded row and a hidden tab |
| Search the Assets tab | [Hardware detail search](../objects/fleet/hardware.md) | [assetDetailsSearch.test.mjs](../../test/assetDetailsSearch.test.mjs) |
| Page full activity | [Recent and full activity](../objects/fleet/activity.md) | Check the last cursor and a changed device |
| Display Windows Overview | [Windows security panel](../objects/fleet/overview.md) | [recoveryCoverage.test.mjs](../../test/recoveryCoverage.test.mjs) |
| Change Windows viewer roles | [Windows security panel](../objects/fleet/overview.md) | [overviewAccess.test.mjs](../../test/overviewAccess.test.mjs) and the backend permission matrix |
| Edit field opt-ins | [Custom field permissions](../objects/settings/fields.md) | Check new fields and a non-agent definition |
| Edit a group or review a rollback | [Agent Updates dialog](../objects/settings/groups.md) → [Preview and apply a group](../processes/review.md) | Check stale preview rejection with a mocked response |
| Configure CortenDesk | [CortenDesk policy form](../objects/settings/cortendesk.md) | Check an empty policy selection against a mock |
| Change dashboard packaging, the displayed build or workers | [Dashboard package](../objects/settings/build.md) → [Build the dashboard candidate](../processes/package.md) | [check-build.cjs](../../scripts/check-build.cjs) |

## Outputs

A scoped list of files, affected consumers, tests and any unresolved dependencies. Keep private environment-specific paths outside the fork.

## Check

A reviewer can trace the proposed change back to source, name a directly affected consumer and explain one neighboring behavior that should stay unchanged.
