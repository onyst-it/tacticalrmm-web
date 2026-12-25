export function volumeLabel(volume) {
  return (
    volume.DriveLetter ||
    (volume.VolumeID ? "Volume " + volume.VolumeID : "Unidentified volume")
  );
}

// Stable identifiers only. Drive letters are presentation, never proof of coverage.
export function coverage(volumes, records) {
  if (!Array.isArray(volumes)) return [];
  const matching = new Map((records || []).map((r) => [r.id, r]));
  return volumes.map((v) => {
    const label = volumeLabel(v);
    const ids = Array.isArray(v.RecoveryProtectors)
      ? [...new Set(v.RecoveryProtectors)]
      : null;
    if (!ids)
      return { label, state: "Recovery status unknown", attention: true };
    if (!ids.length)
      return v.ConversionStatus === 0
        ? { label, state: "Decrypted", attention: false }
        : { label, state: "No recovery password protector", attention: true };
    const count = ids.filter((id) => {
      const r = matching.get(id);
      return r && (!r.volume || r.volume === v.VolumeID);
    }).length;
    return {
      label,
      state: count + " of " + ids.length + " recovery records stored",
      attention: count !== ids.length,
    };
  });
}

export function escrowNotice(value) {
  return (
    {
      received: "Encrypted records received. Confirm recovery separately.",
      no_source: "No encrypted source connected. Only inventory is updating.",
      no_records: "The encrypted source supplied no matching records.",
      not_approved: "Source not approved for this endpoint.",
      client_changed: "Client changed. Review recovery access.",
      conflict: "Conflicting record. The earlier copy was preserved.",
      invalid: "One or more records failed validation.",
      unmatched: "One or more records did not match this inventory.",
    }[value] || "Awaiting an hourly recovery report."
  );
}
