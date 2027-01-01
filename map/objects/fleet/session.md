---
type: object
cluster: fleet
universe: live
status: verified
verified_on: 2027-01-01
revision: 10b14bed8c6c9fc47ebe705f16b2c7110da53448
entity: src/boot/session.js
---

# Dashboard session

A saved sign-in is a candidate for validation. The router waits for the API before mounting a protected page.

## Why this shape

Protect the initial paint, Quasar dialogs moved outside the app root, and pages restored from browser history. Clearing a single component would leave other sensitive surfaces visible.

## Shape

The guard checks `GET /accounts/session/` and requires a successful authenticated result with a valid remaining lifetime. The frontend accepts a shorter deadline immediately. Only trusted operator input followed by a positive server check can accept an extension. Foreground tabs recheck every minute. An independent timer enforces the known deadline during slow requests.

The cover hides the document on backgrounding and page suspension. Focus and restore trigger fresh verification. A failed network check leaves Retry and Sign out available. A rejected session goes to login. Replacing the active document clears in-memory views, dialogs and socket state. Other tabs respond to account changes.

## Connected to

Deploy the backend probe before this dashboard and confirm that the authenticated API gateway reaches it. Roll the dashboard back first if necessary. Keep the login and two-factor paths usable without loading inventory.

## If you change this

- **Hits** Direct links, login, two-factor setup, logout, denial, retry, idle expiry and tab restoration.
- **Does not hit** Existing Knox token storage, upstream SSO cookies and server renewal rules remain separate. Operator input alone cannot authorize an API request.

## Surfaces

The build check requires the cover and probe. The [mobile dashboard](mobile.md) test also asserts that an expired deep link never mounts the dashboard or requests inventory.

## See

- [index.html:22](../../../index.html#L22)
- [src/boot/axios.js:45](../../../src/boot/axios.js#L45)
- [src/boot/axios.js:74](../../../src/boot/axios.js#L74)
- [src/boot/session.js:99](../../../src/boot/session.js#L99)
- [src/boot/session.js:120](../../../src/boot/session.js#L120)
- [src/boot/session.js:190](../../../src/boot/session.js#L190)
- [src/boot/session.js:211](../../../src/boot/session.js#L211)
- [src/stores/auth.ts:69](../../../src/stores/auth.ts#L69)
