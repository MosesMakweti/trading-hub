import { expect, it } from "vitest";
import { dashboardR } from "./dashboard-r";
const trade = (actual: number | null, planned: number | null, dateKey = "2026-02-02") => ({ dateKey, actual, planned });
it("leaves empty and missing expectations unavailable", () => {
  expect(dashboardR([]).actualCurve).toEqual([]);
  expect(dashboardR([trade(2, null), trade(null, 2), trade(1, NaN)]).comparison).toEqual([]);
});
it("pairs within trades even on shared dates and keeps genuine zero", () => {
  const data = dashboardR([trade(0, 0), trade(3, null), trade(null, 4), trade(-1, 1, "2026-02-01"), trade(2, 2)]);
  expect(data).toMatchObject({ matched: 3, recorded: 4, settled: 5 });
  expect(data.comparison.map((d) => [d.cumulativeActualR, d.cumulativeExpectedR])).toEqual([
    [-1, 1],
    [1, 3],
  ]);
  expect(data.actualCurve.at(-1)?.value).toBe(4);
});
