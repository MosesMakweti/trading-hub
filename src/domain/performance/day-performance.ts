/**
 * Shared daily-performance classification and intensity (Journal redesign
 * Phase 6) — the one rule the Dashboard mini calendar and the main Journal
 * colour days by. Pure; no I/O.
 *
 * A day is classified on its NET REALISED result from SETTLED executed trades:
 *  - the Performance Account P&L when every settled trade of the day has one
 *    (LIVE), otherwise
 *  - settled realised R (Backtesting settles from prices and has no money).
 *
 * Open positions never colour a day: a day whose executed trades are all
 * still open is PENDING, never breakeven. Cancelled ideas and missed setups
 * are not trades and never make a day "traded".
 */

export type DayPerformanceClass = "PROFIT" | "LOSS" | "BREAKEVEN" | "PENDING" | "NONE";

/** What the classifier needs about a day (a subset of DailyPerformanceSummaryDTO). */
export interface DayPerformanceInput {
  executedTradeCount: number;
  /** Executed trades of the day that are settled. */
  settledCount: number;
  /** Σ Performance Account P&L of settled trades; null when any settled trade lacks one. */
  settledPnl: number | null;
  /** Σ realised R of settled trades. */
  settledR: number;
}

/** Values that display as zero: half a currency unit, or a hundredth of an R. */
export const PNL_EPSILON = 0.5;
export const R_EPSILON = 0.005;

/** The basis a classified value is expressed in. */
export type DayPerformanceBasis = "PNL" | "R";

export interface DayPerformance {
  class: DayPerformanceClass;
  /** The signed net value the class was decided on; null for PENDING / NONE. */
  value: number | null;
  basis: DayPerformanceBasis;
}

export function classifyDay(day: DayPerformanceInput | null | undefined): DayPerformance {
  if (!day || day.executedTradeCount <= 0) return { class: "NONE", value: null, basis: "PNL" };
  const basis: DayPerformanceBasis = day.settledPnl != null ? "PNL" : "R";
  if (day.settledCount <= 0) return { class: "PENDING", value: null, basis };
  const value = basis === "PNL" ? (day.settledPnl as number) : day.settledR;
  const epsilon = basis === "PNL" ? PNL_EPSILON : R_EPSILON;
  if (value > epsilon) return { class: "PROFIT", value, basis };
  if (value < -epsilon) return { class: "LOSS", value, basis };
  return { class: "BREAKEVEN", value, basis };
}

/** Intensity step for a profit / loss day: 1 light · 2 medium · 3 deep. */
export type IntensityStep = 1 | 2 | 3;

/** Below this many profit/loss days the trader's own history is too short to normalise against. */
export const MIN_HISTORY_DAYS = 5;

/**
 * The magnitude that maps to full intensity: the 90th percentile of |value|
 * over the trader's profit and loss days (one scale for both signs, so a
 * deep red and a deep green mean comparable sizes). A percentile, not the
 * maximum, so one outlier day doesn't wash every other day out. Days are
 * normalised within one basis — P&L and R magnitudes are never mixed.
 * Returns null when history is too short (callers fall back to a single step).
 */
export function intensityScale(days: DayPerformance[], basis: DayPerformanceBasis): number | null {
  const magnitudes = days
    .filter((d) => d.basis === basis && (d.class === "PROFIT" || d.class === "LOSS") && d.value != null)
    .map((d) => Math.abs(d.value as number))
    .sort((a, b) => a - b);
  if (magnitudes.length < MIN_HISTORY_DAYS) return null;
  return percentile(magnitudes, 0.9);
}

/** Linear-interpolated percentile of an ascending array (0 ≤ p ≤ 1). */
export function percentile(sortedAsc: number[], p: number): number {
  if (sortedAsc.length === 0) return 0;
  const rank = (sortedAsc.length - 1) * Math.min(1, Math.max(0, p));
  const lo = Math.floor(rank);
  const hi = Math.ceil(rank);
  return sortedAsc[lo] + (sortedAsc[hi] - sortedAsc[lo]) * (rank - lo);
}

/**
 * Step for one day against the scale: ≤ ⅓ of the scale → 1, ≤ ⅔ → 2, above → 3
 * (clamped). With no scale (short history) every profit/loss day is step 2,
 * so colour still reads without implying a ranking that doesn't exist yet.
 */
export function intensityStep(day: DayPerformance, scale: number | null): IntensityStep | null {
  if ((day.class !== "PROFIT" && day.class !== "LOSS") || day.value == null) return null;
  if (scale == null || scale <= 0) return 2;
  const t = Math.min(1, Math.abs(day.value) / scale);
  return t <= 1 / 3 ? 1 : t <= 2 / 3 ? 2 : 3;
}

export interface ClassifiedDay {
  performance: DayPerformance;
  step: IntensityStep | null;
}

/**
 * Classifies every day and assigns intensity against the trader's own
 * history (scale computed per basis over ALL given days, so a month's
 * colours don't shift when the visible month changes).
 */
export function classifyDays<T extends DayPerformanceInput & { dateKey: string }>(days: Iterable<T>): Map<string, ClassifiedDay> {
  const classified = Array.from(days, (d) => [d.dateKey, classifyDay(d)] as const);
  const all = classified.map(([, p]) => p);
  const scales = { PNL: intensityScale(all, "PNL"), R: intensityScale(all, "R") };
  return new Map(classified.map(([key, performance]) => [key, { performance, step: intensityStep(performance, scales[performance.basis]) }]));
}
