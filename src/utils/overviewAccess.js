// Legacy servers only have the combined operator switch. An explicit denial
// always wins, even if an outdated dashboard flag claims broader access.
export function overviewAccess(status) {
  const legacy = status.operator === true;
  const admin = status.can_view_admin ?? legacy;
  const recovery = status.can_view_recovery ?? legacy;
  return {
    admin: admin === true,
    recovery: recovery === true,
    initialize:
      admin === true && (status.can_initialize_admin ?? legacy) === true,
    addRecovery:
      recovery === true && (status.can_add_recovery ?? legacy) === true,
  };
}

export function accessMessage(status, permission) {
  if (status.operator === undefined) return "Checking access…";
  if (status.operator_approval_required)
    return "Vault operator approval required";
  if (status.relogin) return "Sign out and sign in with TRMM 2FA to unlock";
  if (status.vault_unavailable) return "Vault unavailable";
  return "Requires " + permission;
}

export function rotationStatus(status, date) {
  if (status.operator === undefined) return "";
  const setup = status.report?.admin_setup;
  const explanations = {
    missing: "Managed local account missing. Checking again hourly.",
    disabled: "Account locked or disabled, or management disabled locally",
    unsupported: "Local account management unavailable on this Windows host",
    review: "Check the local administrator identity, client and vault binding",
    policy: "Waiting for an authorized rotation manager",
    vault: "Waiting for the password vault",
    waiting: "Waiting for the Windows agent to confirm automatic setup",
  };
  if (Object.hasOwn(explanations, setup)) return explanations[setup];
  if (status.state === "unmanaged") {
    if (!status.reported) return "Awaiting Windows inventory";
    return status.report?.admin_rotation_enabled
      ? "No managed password stored"
      : "Awaiting automatic setup from Windows agent 2.12.0.16 or later";
  }
  if (!["idle", "ack"].includes(status.state))
    return "Pending endpoint confirmation";
  if (status.due) return "Rotation due " + date(status.due);
  if (status.updated) return "Last confirmed " + date(status.updated);
  return "No confirmed password";
}
