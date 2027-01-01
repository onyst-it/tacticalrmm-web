---
type: object
cluster: fleet
universe: live
status: verified
verified_on: 2027-01-01
revision: 10b14bed8c6c9fc47ebe705f16b2c7110da53448
entity: src/css/responsive.css
---

# Mobile dashboard

The compact view shows Clients, Assets or Details using the same fleet data and selection as the desktop grid.

## Why this shape

Three simultaneous panes leave too little space for a phone. Actions need a touch target and a way to reach filters without a context click.

## Shape

The compact breakpoint is a width up to 1100 CSS pixels or a height below 540. Assets starts in list mode. Columns exposes the full grid and filters. Tapping the asset opens Details. Checkboxes update bulk selection independently. A client or site change returns to Assets. The desktop view keeps the splitters.

## Connected to

See [filtered selection](grid.md), [bulk actions](bulk.md) and [session validation](session.md). Keep the layout breakpoint in sync with the dashboard and standalone agent view.

## If you change this

- **Hits** Compact navigation, filters, client and asset actions, selection, scrolling, orientation changes and dialogs.
- **Does not hit** Layout and navigation grant no additional server permissions and change no agent telemetry.

## Surfaces

After building, run `node scripts/check-session-mobile.cjs` with Playwright and its Chromium and WebKit binaries available to Node. The optional test suite used Playwright 1.66.1. It serves the built files from memory or disk, intercepts HTTP and WebSocket traffic and supplies synthetic responses. Set `QA_OUT` to an existing local directory for screenshots. The tests run independently of production credentials. Verify physical Safari, virtual keyboards and the real SSO flow separately before declaring device coverage.

## See

- [src/views/DashboardView.vue:473](../../../src/views/DashboardView.vue#L473)
- [src/views/DashboardView.vue:940](../../../src/views/DashboardView.vue#L940)
- [src/components/AgentTable.vue:113](../../../src/components/AgentTable.vue#L113)
- [src/components/AgentTable.vue:614](../../../src/components/AgentTable.vue#L614)
- [src/css/responsive.css:52](../../../src/css/responsive.css#L52)
- [src/css/responsive.css:237](../../../src/css/responsive.css#L237)
- [scripts/check-session-mobile.cjs:231](../../../scripts/check-session-mobile.cjs#L231)
