export function localDayBounds(reference = new Date()) {
  const start = new Date(reference);
  start.setHours(0, 0, 0, 0);
  const end = new Date(reference);
  end.setHours(23, 59, 59, 999);
  return { from: start, to: end };
}

export function parseDayBounds(fromIso?: string | null, toIso?: string | null) {
  if (fromIso || toIso) {
    const from = fromIso ? new Date(fromIso) : localDayBounds().from;
    const to = toIso ? new Date(toIso) : localDayBounds().to;
    if (!Number.isNaN(from.getTime()) && !Number.isNaN(to.getTime())) {
      return { from, to };
    }
  }
  return localDayBounds();
}
