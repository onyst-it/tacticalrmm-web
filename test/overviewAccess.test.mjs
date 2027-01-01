import assert from "node:assert/strict";
import test from "node:test";
import {
  accessMessage,
  overviewAccess,
  rotationStatus,
} from "../src/utils/overviewAccess.js";

test("each Windows viewer can see only its field, without editing", () => {
  for (const admin of [true, false]) {
    assert.deepEqual(
      overviewAccess({
        operator: false,
        can_view_admin: admin,
        can_view_recovery: !admin,
        can_initialize_admin: false,
        can_add_recovery: false,
      }),
      { admin, recovery: !admin, initialize: false, addRecovery: false },
    );
  }
});

test("manual fallback is independent of password initialization", () => {
  const both = overviewAccess({
    operator: false,
    can_view_admin: true,
    can_view_recovery: true,
    can_initialize_admin: false,
    can_add_recovery: true,
  });
  assert.deepEqual(both, {
    admin: true,
    recovery: true,
    initialize: false,
    addRecovery: true,
  });
});

test("loading and access errors never grant buttons or show a missing password as confirmed", () => {
  assert.ok(Object.values(overviewAccess({})).every((x) => !x));
  assert.ok(Object.values(overviewAccess({ operator: true })).every(Boolean));
  assert.ok(
    Object.values(
      overviewAccess({
        operator: true,
        can_view_admin: false,
        can_view_recovery: false,
      }),
    ).every((x) => !x),
  );
  const none = { operator: false };
  assert.match(accessMessage({}), /Checking/);
  assert.match(accessMessage({ ...none, relogin: true }), /2FA/);
  assert.match(
    accessMessage({ ...none, operator_approval_required: true }),
    /operator approval/,
  );
  assert.match(
    accessMessage({ ...none, vault_unavailable: true }),
    /unavailable/,
  );
  assert.equal(
    accessMessage(none, "View Local Admin Password"),
    "Requires View Local Admin Password",
  );
  assert.match(
    rotationStatus({ ...none, state: "unmanaged" }),
    /Awaiting Windows/,
  );
  assert.match(
    rotationStatus({ ...none, state: "unmanaged", reported: "now" }),
    /not configured/,
  );
  assert.match(rotationStatus({ ...none, state: "idle" }), /No confirmed/);
  assert.equal(
    rotationStatus({ ...none, state: "ack", due: "soon" }, String),
    "Rotation due soon",
  );
});
