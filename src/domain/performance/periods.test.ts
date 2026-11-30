import { describe, expect, it } from "vitest";

import { periodTotals, recentDailySeries, weekStartOf } from "./periods";

const entries = [
  { dateKey: "2026-10-31", pnl: 900, tradeCount: 2 }, // previous month
  { dateKey: "2026-11-02", pnl: -200, tradeCount: 1 }, // Monday, earlier week
  { dateKey: "2026-11-23", pnl: 150, tradeCount: 1 }, // Monday of the current week
  { dateKey: "2026-11-27", pnl: -50, tradeCount: 3 },
  { dateKey: "2026-11-30", pnl: 400, tradeCount: 2 }, // today (Monday? no — see weekStartOf)
];

describe("performance/periods", () => {
  it("finds the Monday of a week", () => {
    expect(weekStartOf("2026-11-30")).toBe("2026-11-30"); // a Monday
    expect(weekStartOf("2026-11-29")).toBe("2026-11-23"); // Sunday belongs to the prior week
    expect(weekStartOf("2026-11-27")).toBe("2026-11-23");
  });

  it("rolls up today, week and month from the daily ledger", () => {
    const t = periodTotals(entries, "2026-11-30");
    expect(t.today).toEqual({ pnl: 400, trades: 2, activeDays: 1 });
    expect(t.week).toEqual({ pnl: 400, trades: 2, activeDays: 1 });
    expect(t.month).toEqual({ pnl: 300, trades: 7, activeDays: 4 });
    const fri = periodTotals(entries, "2026-11-27");
    expect(fri.week).toEqual({ pnl: 100, trades: 4, activeDays: 2 });
  });

  it("zero-fills a recent daily series ending today", () => {
    const s = recentDailySeries(entries, "2026-11-30", 4);
    expect(s).toEqual([
      { dateKey: "2026-11-27", pnl: -50 },
      { dateKey: "2026-11-28", pnl: 0 },
      { dateKey: "2026-11-29", pnl: 0 },
      { dateKey: "2026-11-30", pnl: 400 },
    ]);
  });
});
