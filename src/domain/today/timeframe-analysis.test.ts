import { describe, expect, it } from "vitest";

import {
  analysisProgress,
  applyTimeframeAnalysisPatch,
  buildTimeframeAnalysis,
  isStructureOutdated,
  parseTimeframeAnalysis,
  resyncTimeframeAnalysis,
  type StrategyStructure,
} from "@/domain/today/timeframe-analysis";

const now = new Date("2026-11-30T08:00:00Z");
const strategy = (): StrategyStructure => ({
  id: "s1",
  name: "London",
  version: 3,
  timeframes: [
    { id: "m5", name: "M5", role: "LTF", checkpoints: [{ id: "c5", title: "Entry trigger" }] },
    { id: "d1", name: "Daily", role: "HTF", checkpoints: [{ id: "c1", title: "Trend" }, { id: "c2", title: "Draw on liquidity" }] },
    { id: "x", name: "Notes", role: null, checkpoints: [] },
    { id: "h1", name: "H1", role: "MTF", checkpoints: [{ id: "c3", title: "Structure shift" }] },
  ],
});

describe("timeframe analysis snapshot", () => {
  it("orders top-down (HTF → MTF → LTF → uncategorised) and starts empty", () => {
    const s = buildTimeframeAnalysis(strategy(), now);
    expect(s.timeframes.map((t) => t.name)).toEqual(["Daily", "H1", "M5", "Notes"]);
    expect(s).toMatchObject({ strategyId: "s1", strategyVersion: 3, capturedAt: now.toISOString() });
    expect(analysisProgress(s)).toEqual({ done: 0, total: 4 });
  });

  it("applies ticks and notes, and rejects unknown ids instead of inventing them", () => {
    let s = buildTimeframeAnalysis(strategy(), now);
    s = applyTimeframeAnalysisPatch(s, { kind: "checkpoint", timeframeId: "d1", checkpointId: "c1", checked: true })!;
    s = applyTimeframeAnalysisPatch(s, { kind: "notes", timeframeId: "d1", notes: "Bullish, sweep of PDL" })!;
    expect(s.timeframes[0]).toMatchObject({ checked: ["c1"], notes: "Bullish, sweep of PDL" });
    s = applyTimeframeAnalysisPatch(s, { kind: "checkpoint", timeframeId: "d1", checkpointId: "c1", checked: false })!;
    expect(s.timeframes[0].checked).toEqual([]);
    expect(applyTimeframeAnalysisPatch(s, { kind: "checkpoint", timeframeId: "d1", checkpointId: "c5", checked: true })).toBeNull();
    expect(applyTimeframeAnalysisPatch(s, { kind: "notes", timeframeId: "nope", notes: "" })).toBeNull();
  });

  it("detects a changed strategy and resyncs keeping answers that still have a home", () => {
    let s = buildTimeframeAnalysis(strategy(), now);
    s = applyTimeframeAnalysisPatch(s, { kind: "checkpoint", timeframeId: "d1", checkpointId: "c2", checked: true })!;
    s = applyTimeframeAnalysisPatch(s, { kind: "checkpoint", timeframeId: "h1", checkpointId: "c3", checked: true })!;
    s = applyTimeframeAnalysisPatch(s, { kind: "notes", timeframeId: "h1", notes: "BOS up" })!;
    expect(isStructureOutdated(s, strategy())).toBe(false);

    const edited = strategy();
    edited.version = 4;
    edited.timeframes[1].checkpoints = [{ id: "c2", title: "Draw on liquidity" }]; // c1 removed
    edited.timeframes[3].checkpoints.push({ id: "c4", title: "Order block" });
    expect(isStructureOutdated(s, edited)).toBe(true);

    const r = resyncTimeframeAnalysis(s, edited, now);
    expect(r.strategyVersion).toBe(4);
    expect(r.timeframes.find((t) => t.timeframeId === "d1")).toMatchObject({ checked: ["c2"] });
    expect(r.timeframes.find((t) => t.timeframeId === "h1")).toMatchObject({ checked: ["c3"], notes: "BOS up" });
  });

  it("a different strategy starts fresh; stored JSON is parsed defensively", () => {
    const s = applyTimeframeAnalysisPatch(buildTimeframeAnalysis(strategy(), now), { kind: "notes", timeframeId: "d1", notes: "x" })!;
    const other = { ...strategy(), id: "s2" };
    expect(resyncTimeframeAnalysis(s, other, now).timeframes.every((t) => t.notes === "")).toBe(true);
    expect(parseTimeframeAnalysis(s)).toEqual(s);
    expect(parseTimeframeAnalysis({ version: 2 })).toBeNull();
    expect(parseTimeframeAnalysis(null)).toBeNull();
  });
});
