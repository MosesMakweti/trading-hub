import type { ClassifiedDay, DayPerformanceClass, IntensityStep } from "@/domain/performance/day-performance";
import { VIZ, tint } from "@/components/viz/tokens";

/**
 * Day colours (Phase 6) — one convention for the Dashboard mini calendar and
 * the Journal: green profit, red loss, pale yellow breakeven, neutral for no
 * trades / still open. Tints mix over `--card`, so they adapt to light and dark.
 */
const STEP_PERCENT: Record<IntensityStep, number> = { 1: 14, 2: 26, 3: 40 };
/** Flat fill used where no intensity is shown (Dashboard mini calendar). */
const FLAT_PERCENT = 26;

export function dayFill(day: ClassifiedDay | undefined, { flat = false } = {}): string | undefined {
  if (!day) return undefined;
  const { class: cls } = day.performance;
  if (cls === "BREAKEVEN") return VIZ.breakeven;
  if (cls !== "PROFIT" && cls !== "LOSS") return undefined;
  const percent = flat || day.step == null ? FLAT_PERCENT : STEP_PERCENT[day.step];
  return tint(cls === "PROFIT" ? VIZ.profit : VIZ.loss, percent);
}

export const DAY_TEXT: Record<DayPerformanceClass, string> = {
  PROFIT: "text-success",
  LOSS: "text-danger",
  // Ink, not amber: legible on the pale-yellow fill in both themes.
  BREAKEVEN: "text-foreground/80",
  PENDING: "text-muted-foreground",
  NONE: "text-muted-foreground",
};

export const DAY_LABEL: Record<DayPerformanceClass, string> = {
  PROFIT: "Profit",
  LOSS: "Loss",
  BREAKEVEN: "Breakeven",
  PENDING: "Open",
  NONE: "No trades",
};

/** Legend swatches (a fixed, mid-intensity sample of each colour). */
export const DAY_LEGEND: { cls: DayPerformanceClass; fill: string | undefined }[] = [
  { cls: "PROFIT", fill: tint(VIZ.profit, STEP_PERCENT[2]) },
  { cls: "LOSS", fill: tint(VIZ.loss, STEP_PERCENT[2]) },
  { cls: "BREAKEVEN", fill: VIZ.breakeven },
  { cls: "NONE", fill: undefined },
];
