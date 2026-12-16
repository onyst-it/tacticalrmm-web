import { isIndefiniteLease, leaseRemaining } from "./lease.js";

const text = { type: "text" };
const boolean = { type: "boolean" };
const number = { type: "number" };
const calendar = { type: "date" };
const choice = (options) => ({
  type: "choice",
  options: Object.entries(options).map(([value, label]) => ({ value, label })),
});
const field = (name, label, type, read) => ({ name, label, ...type, read });

function alertColumn(label, icon, policy, setting) {
  return {
    label,
    icon,
    fields: [
      field(
        "enabled",
        "Enabled",
        boolean,
        (row) => row.alert_template?.[policy] ?? row[setting],
      ),
    ],
  };
}

export const agentFilterHeaders = {
  smsalert: alertColumn(
    "Overdue SMS Alert",
    "phone_android",
    "always_text",
    "overdue_text_alert",
  ),
  emailalert: alertColumn(
    "Overdue Email Alert",
    "email",
    "always_email",
    "overdue_email_alert",
  ),
  dashboardalert: alertColumn(
    "Overdue Dashboard Alert",
    "notifications",
    "always_alert",
    "overdue_dashboard_alert",
  ),
  plat: {
    label: "Platform",
    type: choice({ windows: "Windows", linux: "Linux", darwin: "macOS" }),
  },
  "mon-type": {
    label: "Monitoring Type",
    type: choice({ server: "Server", workstation: "Workstation" }),
  },
  agentstatus: {
    type: choice({ online: "Online", offline: "Offline", overdue: "Overdue" }),
  },
  "checks-status": {
    label: "Checks Status",
    icon: "fas fa-check-double",
    fields: [
      field(
        "maintenance",
        "Maintenance mode",
        boolean,
        (row) => row.maintenance_mode,
      ),
      ...Object.entries({
        failing: "Failing checks",
        warning: "Warnings",
        info: "Informational checks",
        passing: "Passing checks",
        total: "Total checks",
      }).map(([key, label]) =>
        field(key, label, number, (row) => row.checks?.[key]),
      ),
    ],
  },
  patchespending: {
    label: "Patches Pending",
    icon: "verified_user",
    type: boolean,
  },
  pendingactions: {
    label: "Pending Actions",
    icon: "far fa-clock",
    type: number,
  },
  needs_reboot: { label: "Reboot", icon: "fas fa-power-off", type: boolean },
  user: {
    fields: [
      field("username", "Username", text, (row) =>
        row.logged_username === "-" ? null : row.logged_username,
      ),
      field("lastReported", "Last reported user", boolean, (row) =>
        row.logged_username && row.logged_username !== "-"
          ? row.italic || row.status !== "online"
          : null,
      ),
      field(
        "accountType",
        "Windows account type",
        choice({
          ad: "Active Directory account",
          entra: "Microsoft Entra account",
          microsoft: "Microsoft account",
          local: "Local Windows account",
        }),
        (row) =>
          row.logged_username && row.logged_username !== "-"
            ? row.windows_user_context?.account_type
            : null,
      ),
      field("admin", "Administrator", boolean, (row) =>
        row.logged_username && row.logged_username !== "-"
          ? row.windows_user_context?.admin
          : null,
      ),
    ],
  },
  battery: {
    fields: [
      field(
        "state",
        "Power state",
        choice({
          charging: "Plugged in, charging",
          plugged_in: "Plugged in, not charging",
          on_battery: "On battery",
          no_battery: "No system battery",
          unknown: "Unknown",
        }),
        (row) => row.battery_status?.state,
      ),
      field(
        "percent",
        "Charge percentage",
        number,
        (row) => row.battery_status?.percent,
      ),
      field(
        "source",
        "Power source",
        choice({ ups: "UPS", system: "System" }),
        (row) =>
          row.battery_status ? row.battery_status.source || "system" : null,
      ),
    ],
  },
  leased: {
    fields: [
      field("leased", "Leased", boolean, (row) => row.leased),
      field("indefinite", "Indefinite (HaaS)", boolean, isIndefiniteLease),
      field("months", "Months remaining", number, (row) =>
        row.leased ? leaseRemaining(row.lease_end_date)?.months : null,
      ),
      field("end", "Lease end date", calendar, (row) =>
        row.leased ? row.lease_end_date : null,
      ),
    ],
  },
  last_seen: {
    fields: [
      field("date", "Last response date", calendar, (row) =>
        localDay(row.last_seen),
      ),
    ],
  },
  boot_time: {
    fields: [
      field("date", "Boot date", calendar, (row) =>
        row.boot_time > 0 ? localDay(Number(row.boot_time) * 1000) : null,
      ),
    ],
  },
};

export function agentColumnFields(column) {
  const config = agentFilterHeaders[column.name];
  return (
    config?.fields ?? [
      field(
        "value",
        column.label || config?.label,
        config?.type ?? text,
        (row) =>
          typeof column.field === "function"
            ? column.field(row)
            : row[column.field ?? column.name],
      ),
    ]
  );
}

const operators = {
  text: {
    contains: "Contains",
    notContains: "Does not contain",
    eq: "Equals",
    ne: "Does not equal",
    starts: "Starts with",
    ends: "Ends with",
    regex: "Matches regex",
    notRegex: "Does not match regex",
  },
  choice: { eq: "Is", ne: "Is not" },
  boolean: { eq: "Is" },
  number: {
    eq: "Equals",
    ne: "Does not equal",
    gt: "Greater than",
    gte: "At least",
    lt: "Less than",
    lte: "At most",
  },
  date: {
    eq: "On",
    ne: "Not on",
    lt: "Before",
    lte: "On or before",
    gt: "After",
    gte: "On or after",
  },
};

export function agentFilterOperators(type) {
  return Object.entries({
    ...operators[type],
    empty: "Is empty",
    notEmpty: "Is not empty",
  }).map(([value, label]) => ({ value, label }));
}

export const filterNeedsValue = (operator) =>
  operator !== "empty" && operator !== "notEmpty";
const isEmpty = (value) =>
  value === undefined || value === null || value === "";

function localDay(value) {
  if (isEmpty(value)) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  return [
    String(date.getFullYear()).padStart(4, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function normalize(type, value) {
  switch (type) {
    case "number":
      return Number(value);
    case "text":
      return String(value).toLowerCase();
    default:
      return value;
  }
}

export function compileAgentColumnFilter(column, rule) {
  const { type, options, read } = agentColumnFields(column).find(
    (item) => item.name === rule.field,
  );
  const { operator } = rule;
  if (operator === "empty") return (row) => isEmpty(read(row));
  if (operator === "notEmpty") return (row) => !isEmpty(read(row));
  if (isEmpty(rule.value)) throw new Error("Enter a value.");
  const expected = normalize(type, rule.value);
  if (
    type === "number" &&
    (String(rule.value).trim() === "" || !Number.isFinite(expected))
  ) {
    throw new Error("Enter a number.");
  }
  if (type === "date") {
    const date = new Date(expected + "T00:00:00Z");
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(expected) ||
      !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0, 10) !== expected
    ) {
      throw new Error("Enter a valid calendar date.");
    }
  }
  if (type === "boolean" && typeof expected !== "boolean")
    throw new Error("Choose Yes or No.");
  if (options && !options.some(({ value }) => value === expected))
    throw new Error("Choose a value.");

  let compare;
  switch (operator) {
    case "contains":
      compare = (actual) => actual.includes(expected);
      break;
    case "notContains":
      compare = (actual) => !actual.includes(expected);
      break;
    case "starts":
      compare = (actual) => actual.startsWith(expected);
      break;
    case "ends":
      compare = (actual) => actual.endsWith(expected);
      break;
    case "eq":
      compare = (actual) => actual === expected;
      break;
    case "ne":
      compare = (actual) => actual !== expected;
      break;
    case "gt":
      compare = (actual) => actual > expected;
      break;
    case "gte":
      compare = (actual) => actual >= expected;
      break;
    case "lt":
      compare = (actual) => actual < expected;
      break;
    case "lte":
      compare = (actual) => actual <= expected;
      break;
    case "regex":
    case "notRegex": {
      let pattern;
      try {
        pattern = new RegExp(rule.value, "i");
      } catch {
        throw new Error("Enter a valid regular expression.");
      }
      return (row) => {
        const value = read(row);
        return (
          !isEmpty(value) && pattern.test(value) === (operator === "regex")
        );
      };
    }
    default:
      throw new Error("Choose a filter operator.");
  }
  return (row) => {
    const value = read(row);
    return !isEmpty(value) && compare(normalize(type, value));
  };
}
