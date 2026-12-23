import { roleRank } from "@/domain/strategies/timeframe-role";

/**
 * Today Plan · strategy analysis board (Redesign Phase 4) — the frozen,
 * per-asset record of a day's top-down analysis against one strategy.
 *
 * Stored on DailyAssetAnalysis.timeframeAnalysis. It snapshots the strategy's
 * timeframes and checkpoints at the moment the trader starts the analysis, so
 * editing the strategy later never rewrites a saved day (version integrity).
 * Live strategy changes reach today's analysis only through an explicit
 * resync, which keeps every answer whose checkpoint still exists.
 *
 * Pure; no I/O.
 */

export interface TimeframeAnalysisCheckpoint {
  id: string;
  title: string;
}

export interface TimeframeAnalysisEntry {
  timeframeId: string;
  name: string;
  role: string | null;
  roleLabel: string | null;
  checkpoints: TimeframeAnalysisCheckpoint[];
  /** Ids of checkpoints the trader ticked. */
  checked: string[];
  /** Written analysis for this timeframe (plain text). */
  notes: string;
}

export interface PlannedScenario {
  id: string;
  setupTypeId: string;
  name: string;
  direction: "BULLISH" | "BEARISH" | "NEUTRAL";
  revision: number;
}
export interface TimeframeAnalysisSnapshot {
  plannedScenario?: PlannedScenario | null;
  version: 1;
  strategyId: string;
  strategyName: string;
  strategyVersion: number;
  capturedAt: string;
  timeframes: TimeframeAnalysisEntry[];
}

/** The live strategy structure a snapshot is taken from. */
export interface StrategyStructure {
  id: string;
  name: string;
  version: number;
  timeframes: { id: string; name: string; role?: string | null; roleLabel?: string | null; checkpoints: { id: string; title: string }[] }[];
}

/** HTF → MTF → LTF → custom → uncategorised, keeping the strategy's own order within a group. */
export function orderTimeframes<T extends { role?: string | null }>(timeframes: T[]): T[] {
  return timeframes
    .map((t, i) => ({ t, i }))
    .sort((a, b) => roleRank(a.t.role) - roleRank(b.t.role) || a.i - b.i)
    .map(({ t }) => t);
}

export function buildTimeframeAnalysis(strategy: StrategyStructure, now: Date): TimeframeAnalysisSnapshot {
  return {
    version: 1,
    strategyId: strategy.id,
    strategyName: strategy.name,
    strategyVersion: strategy.version,
    capturedAt: now.toISOString(),
    timeframes: orderTimeframes(strategy.timeframes).map((t) => ({
      timeframeId: t.id,
      name: t.name,
      role: t.role ?? null,
      roleLabel: t.roleLabel ?? null,
      checkpoints: t.checkpoints.map((c) => ({ id: c.id, title: c.title })),
      checked: [],
      notes: "",
    })),
  };
}

/**
 * Re-takes the structure from the live strategy, carrying over every answer
 * (ticks by checkpoint id, notes by timeframe id) that still has a home.
 */
export function resyncTimeframeAnalysis(
  existing: TimeframeAnalysisSnapshot | null,
  strategy: StrategyStructure,
  now: Date,
): TimeframeAnalysisSnapshot {
  const fresh = buildTimeframeAnalysis(strategy, now);
  if (!existing || existing.strategyId !== strategy.id) return fresh;
  const prior = new Map(existing.timeframes.map((t) => [t.timeframeId, t]));
  return {
    ...fresh,
    plannedScenario: existing.plannedScenario ?? null,
    timeframes: fresh.timeframes.map((t) => {
      const old = prior.get(t.timeframeId);
      if (!old) return t;
      const ids = new Set(t.checkpoints.map((c) => c.id));
      return { ...t, checked: old.checked.filter((id) => ids.has(id)), notes: old.notes };
    }),
  };
}

/** True when the live strategy's structure no longer matches the snapshot (names, categories, checkpoints). */
export function isStructureOutdated(snapshot: TimeframeAnalysisSnapshot, strategy: StrategyStructure): boolean {
  if (snapshot.strategyId !== strategy.id) return true;
  const shape = (s: TimeframeAnalysisSnapshot) =>
    JSON.stringify(s.timeframes.map((t) => [t.timeframeId, t.name, t.role, t.roleLabel, t.checkpoints.map((c) => [c.id, c.title])]));
  return shape(snapshot) !== shape(buildTimeframeAnalysis(strategy, new Date(0)));
}

export type TimeframeAnalysisPatch =
  | { kind: "checkpoint"; timeframeId: string; checkpointId: string; checked: boolean }
  | { kind: "notes"; timeframeId: string; notes: string };

/** Applies one answer. Unknown timeframe / checkpoint ids are rejected (null), never invented. */
export function applyTimeframeAnalysisPatch(
  snapshot: TimeframeAnalysisSnapshot,
  patch: TimeframeAnalysisPatch,
): TimeframeAnalysisSnapshot | null {
  const target = snapshot.timeframes.find((t) => t.timeframeId === patch.timeframeId);
  if (!target) return null;
  if (patch.kind === "checkpoint" && !target.checkpoints.some((c) => c.id === patch.checkpointId)) return null;
  return {
    ...snapshot,
    timeframes: snapshot.timeframes.map((t) => {
      if (t.timeframeId !== patch.timeframeId) return t;
      if (patch.kind === "notes") return { ...t, notes: patch.notes };
      const without = t.checked.filter((id) => id !== patch.checkpointId);
      return { ...t, checked: patch.checked ? [...without, patch.checkpointId] : without };
    }),
  };
}

/** Reads a stored value defensively (unknown JSON from the database). */
export function parseTimeframeAnalysis(value: unknown): TimeframeAnalysisSnapshot | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Partial<TimeframeAnalysisSnapshot>;
  if (v.version !== 1 || typeof v.strategyId !== "string" || !Array.isArray(v.timeframes)) return null;
  return v as TimeframeAnalysisSnapshot;
}

/** Completion across all timeframes: ticked / total checkpoints. */
export function analysisProgress(snapshot: TimeframeAnalysisSnapshot): { done: number; total: number } {
  let done = 0;
  let total = 0;
  for (const t of snapshot.timeframes) {
    total += t.checkpoints.length;
    done += t.checked.filter((id) => t.checkpoints.some((c) => c.id === id)).length;
  }
  return { done, total };
}
