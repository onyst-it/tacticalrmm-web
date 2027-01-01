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
  if (status.state === "unmanaged") {
    if (!status.reported) return "Awaiting Windows inventory";
    return status.report?.admin_rotation_enabled
      ? "No managed password stored"
      : "Password rotation is not configured";
  }
  if (!["idle", "ack"].includes(status.state))
    return "Pending endpoint confirmation";
  if (status.due) return "Rotation due " + date(status.due);
  if (status.updated) return "Last confirmed " + date(status.updated);
  return "No confirmed password";
}
