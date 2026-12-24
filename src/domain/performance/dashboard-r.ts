// Input is already account/range filtered and Performance-settled.
export function dashboardR(rows: { dateKey: string; actual: number | null; planned: number | null }[]) {
  const daily = new Map<string, number>();
  const pairs = new Map<string, { actual: number; planned: number }>();
  let matched = 0,
    recorded = 0;
  for (const { dateKey, actual, planned } of rows) {
    if (actual == null || !Number.isFinite(actual)) continue;
    recorded++;
    daily.set(dateKey, (daily.get(dateKey) ?? 0) + actual);
    if (planned == null || !Number.isFinite(planned)) continue;
    matched++;
    const day = pairs.get(dateKey) ?? { actual: 0, planned: 0 };
    day.actual += actual;
    day.planned += planned;
    pairs.set(dateKey, day);
  }
  let total = 0,
    expected = 0,
    realized = 0;
  return {
    matched,
    recorded,
    settled: rows.length,
    actualCurve: [...daily.keys()].sort().map((dateKey) => ({ x: dateKey, value: (total += daily.get(dateKey)!) })),
    comparison: [...pairs.keys()].sort().map((dateKey) => {
      const pair = pairs.get(dateKey)!;
      return { dateKey, cumulativeExpectedR: (expected += pair.planned), cumulativeActualR: (realized += pair.actual) };
    }),
  };
}
