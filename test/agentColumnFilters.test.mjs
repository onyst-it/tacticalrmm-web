import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  agentColumnFields,
  agentFilterHeaders,
  agentFilterOperators,
  compileAgentColumnFilter,
} from "../src/utils/agentColumnFilters.js";

const matches = (column, field, operator, value, row) =>
  compileAgentColumnFilter(column, { field, operator, value })(row);

test("all dashboard columns have a filter with a readable field", () => {
  const dashboard = readFileSync(
    new URL("../src/views/DashboardView.vue", import.meta.url),
    "utf8",
  );
  const visible = dashboard.match(/visibleColumns: \[([^\]]+)\]/)[1];
  const columns = dashboard.match(/columns: \[([\s\S]+?)\n      \],/)[1];
  for (const [, name] of visible.matchAll(/"([^"]+)"/g)) {
    const config = columns
      .split("name: ")
      .find((column) => column.startsWith('"' + name + '"'));
    assert.ok(config, name);
    assert.ok(
      config.match(/label: "[^"]+"/) || agentFilterHeaders[name]?.label,
      name,
    );
    const fields = agentColumnFields({ name, label: name });
    assert.ok(
      fields.every((field) => typeof field.read === "function"),
      name,
    );
    assert.ok(
      fields.every((field) => agentFilterOperators(field.type).length > 2),
      name,
    );
  }
});

test("text operators support domain usernames and case-insensitive regex", () => {
  const column = { name: "user", field: "logged_username" };
  const row = { logged_username: "ONYST\\Alice" };
  assert.ok(matches(column, "username", "contains", "onyst\\", row));
  assert.ok(matches(column, "username", "notContains", "bob", row));
  assert.ok(matches(column, "username", "regex", "^onyst\\\\a", row));
  assert.ok(matches(column, "username", "notRegex", "bob$", row));
  assert.throws(
    () => matches(column, "username", "regex", "[", row),
    /valid regular expression/,
  );
  assert.equal(
    matches(column, "username", "notContains", "alice", {
      logged_username: "-",
    }),
    false,
  );
});

test("typed filters preserve false and zero and validate input", () => {
  assert.ok(
    matches({ name: "smsalert" }, "enabled", "eq", false, {
      alert_template: { always_text: false },
      overdue_text_alert: true,
    }),
  );
  assert.ok(
    matches(
      { name: "pendingactions", field: "pending_actions_count" },
      "value",
      "eq",
      "0",
      {
        pending_actions_count: 0,
      },
    ),
  );
  assert.ok(
    matches({ name: "battery" }, "percent", "lte", "30", {
      battery_status: { source: "ups", state: "on_battery", percent: 24 },
    }),
  );
  assert.ok(
    matches({ name: "leased" }, "end", "lt", "2027-02-01", {
      leased: true,
      lease_end_date: "2027-01-31",
    }),
  );
  assert.throws(
    () => matches({ name: "leased" }, "end", "eq", "2027-02-29", {}),
    /valid calendar date/,
  );
  assert.throws(
    () => matches({ name: "battery" }, "percent", "lte", "infinite", {}),
    /Enter a number/,
  );
});

test("indefinite leases can be filtered without assigning a countdown", () => {
  const column = { name: "leased" };
  const indefinite = { leased: true, lease_term_months: null, lease_end_date: null };
  const fixed = { leased: true, lease_term_months: 24, lease_end_date: "2027-02-01" };
  assert.ok(matches(column, "indefinite", "eq", true, indefinite));
  assert.ok(matches(column, "months", "empty", null, indefinite));
  assert.equal(matches(column, "indefinite", "eq", true, fixed), false);
  assert.equal(matches(column, "indefinite", "eq", true, { leased: false }), false);
});

test("administrator filter distinguishes reported false from missing telemetry", () => {
  const column = { name: "user" };
  const user = {
    logged_username: "zskagen",
    windows_user_context: { admin: false, account_type: "local" },
  };
  assert.ok(matches(column, "admin", "eq", false, user));
  assert.ok(matches(column, "accountType", "eq", "local", user));
  assert.ok(
    matches(column, "admin", "empty", null, { logged_username: "zskagen" }),
  );
  assert.equal(
    matches(column, "admin", "eq", false, { logged_username: "zskagen" }),
    false,
  );
});
