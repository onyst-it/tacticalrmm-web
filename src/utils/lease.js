function calendarMonthOffset(date, months) {
  const result = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0,
  ).getDate();
  result.setDate(Math.min(date.getDate(), lastDay));
  return result;
}

export function isIndefiniteLease(asset) {
  return (
    asset.leased === true &&
    asset.lease_term_months == null &&
    asset.lease_end_date == null
  );
}

export function leaseRemaining(endDate, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(endDate ?? "")) return null;
  const [year, month, day] = endDate.split("-").map(Number);
  const end = new Date(year, month - 1, day);
  if (
    end.getFullYear() !== year ||
    end.getMonth() !== month - 1 ||
    end.getDate() !== day
  ) {
    return null;
  }
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let months = (year - today.getFullYear()) * 12 + month - 1 - today.getMonth();
  if (end > calendarMonthOffset(today, months)) months++;
  return {
    months: Math.max(0, months),
    warning: end < calendarMonthOffset(today, 4),
    date: new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(end),
  };
}
