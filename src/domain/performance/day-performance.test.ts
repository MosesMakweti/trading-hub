import { describe, expect, it } from "vitest";

import { classifyDay, intensityScale, intensityStep, percentile, type DayPerformance } from "@/domain/performance/day-performance";

const day = (o: Partial<Parameters<typeof classifyDay>[0] & object> = {}) => ({
  executedTradeCount: 1,
  settledCount: 1,
  settledPnl: 0,
  settledR: 0,
  ...o,
});

describe("classifyDay", () => {
  it("no executed trades → NONE (cancelled ideas and missed setups don't count)", () => {
    expect(classifyDay(undefined).class).toBe("NONE");
    expect(classifyDay(day({ executedTradeCount: 0, settledCount: 0 })).class).toBe("NONE");
  });

  it("executed but nothing settled → PENDING, never breakeven", () => {
    expect(classifyDay(day({ settledCount: 0, settledPnl: 0 })).class).toBe("PENDING");
  });

  it("classifies on net settled P&L when available", () => {
    expect(classifyDay(day({ settledPnl: 120, settledR: -1 }))).toEqual({ class: "PROFIT", value: 120, basis: "PNL" });
    expect(classifyDay(day({ settledPnl: -80, settledR: 2 })).class).toBe("LOSS");
  });

  it("treats a net that displays as $0 as BREAKEVEN (mixed wins and losses netting out)", () => {
    expect(classifyDay(day({ executedTradeCount: 2, settledCount: 2, settledPnl: 0.4 })).class).toBe("BREAKEVEN");
    expect(classifyDay(day({ settledPnl: -0.49 })).class).toBe("BREAKEVEN");
    expect(classifyDay(day({ settledPnl: 0.51 })).class).toBe("PROFIT");
  });

  it("falls back to settled R when P&L is unavailable (Backtesting)", () => {
    expect(classifyDay(day({ settledPnl: null, settledR: 1.5 }))).toEqual({ class: "PROFIT", value: 1.5, basis: "R" });
    expect(classifyDay(day({ settledPnl: null, settledR: -0.004 })).class).toBe("BREAKEVEN");
    expect(classifyDay(day({ settledPnl: null, settledR: -0.5 })).class).toBe("LOSS");
  });
});

describe("intensity", () => {
  const pnl = (v: number): DayPerformance => ({ class: v > 0 ? "PROFIT" : "LOSS", value: v, basis: "PNL" });

  it("percentile interpolates", () => {
    expect(percentile([1, 2, 3, 4, 5], 0.5)).toBe(3);
    expect(percentile([0, 10], 0.9)).toBe(9);
    expect(percentile([], 0.9)).toBe(0);
  });

  it("uses one scale for both signs, ignores breakeven/pending and other bases", () => {
    const days = [pnl(100), pnl(-200), pnl(300), pnl(-400), pnl(500), { class: "BREAKEVEN", value: 0, basis: "PNL" } as DayPerformance, { class: "PROFIT", value: 9, basis: "R" } as DayPerformance];
    expect(intensityScale(days, "PNL")).toBe(460);
    expect(intensityScale(days, "R")).toBeNull(); // too short
  });

  it("an outlier doesn't wash the rest out (90th percentile, clamped)", () => {
    const days = [10, 20, 30, 40, 50, 60, 70, 80, 90, 10_000].map(pnl);
    const scale = intensityScale(days, "PNL")!;
    expect(scale).toBeLessThan(10_000);
    expect(intensityStep(pnl(10_000), scale)).toBe(3);
    expect(intensityStep(pnl(-90), scale)).toBe(1);
  });

  it("steps: light / medium / deep; null for non-results; medium without history", () => {
    expect(intensityStep(pnl(30), 90)).toBe(1);
    expect(intensityStep(pnl(-50), 90)).toBe(2);
    expect(intensityStep(pnl(80), 90)).toBe(3);
    expect(intensityStep({ class: "BREAKEVEN", value: 0, basis: "PNL" }, 90)).toBeNull();
    expect(intensityStep(pnl(80), null)).toBe(2);
  });
});
