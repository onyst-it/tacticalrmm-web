const stableRelease =
  /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:\.(0|[1-9]\d*))?$/;

export function isNewerStableRelease(available, installed) {
  const candidate = stableRelease.exec(available ?? "");
  const current = stableRelease.exec(installed ?? "");
  if (!candidate || !current) return false;

  for (let position = 1; position <= 4; position++) {
    const next = BigInt(candidate[position] ?? "0");
    const prior = BigInt(current[position] ?? "0");
    if (next !== prior) return next > prior;
  }

  return false;
}
