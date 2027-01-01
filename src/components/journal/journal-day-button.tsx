"use client";

import type { ComponentProps } from "react";
import type { DayButton } from "react-day-picker";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { localDateToKey } from "@/lib/date";
import type { ClassifiedDay } from "@/domain/performance/day-performance";
import { formatRR, formatSignedCurrency } from "@/components/journal/workspace/workspace-ui";
import { DAY_LABEL, DAY_TEXT, dayFill } from "@/components/viz/day-performance-style";

interface DailyPerformance {
  executedTradeCount: number;
  cancelledCount: number;
  totalRealizedR: number;
  missedCount?: number;
}

export function JournalDayButton({
  day,
  modifiers,
  className,
  noteDates,
  dailyPerformance,
  classifiedDays,
  showPnl = true,
  hrefBase = "/journal",
  isInRange,
  closedDates,
  showMissed = false,
  ...props
}: ComponentProps<typeof DayButton> & {
  noteDates: Set<string>;
  dailyPerformance: Map<string, DailyPerformance>;
  /** Shared day classification + intensity (`classifyDays`). */
  classifiedDays: Map<string, ClassifiedDay>;
  /** Live Journal shows money; the Backtesting Journal is R-first. */
  showPnl?: boolean;
  /** Backtesting Journal (Stage 5) — the run's journal base path. */
  hrefBase?: string;
  /** Backtesting Journal — dates outside the run (or its weekdays) are inert. */
  isInRange?: (dateKey: string) => boolean;
  /** Backtesting Journal — closed (completed) simulated days. */
  closedDates?: Set<string>;
  showMissed?: boolean;
}) {
  const router = useRouter();
  const dateKey = localDateToKey(day.date);
  const inRange = isInRange ? isInRange(dateKey) : true;
  const closed = closedDates?.has(dateKey) ?? false;
  const missed = showMissed ? (dailyPerformance.get(dateKey)?.missedCount ?? 0) : 0;
  const hasNote = noteDates.has(dateKey);
  const entry = dailyPerformance.get(dateKey);
  const classified = classifiedDays.get(dateKey);
  const cls = classified?.performance.class ?? "NONE";
  const value = classified?.performance.value;
  const valueLabel =
    cls === "PENDING"
      ? "Open"
      : cls === "BREAKEVEN"
        ? "Breakeven"
        : value == null
        ? null
        : classified?.performance.basis === "PNL" && showPnl
          ? formatSignedCurrency(value)
          : formatRR(value);

  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn(
        "journal-date relative flex aspect-square size-auto w-full flex-col items-center justify-center gap-0.5 border border-foreground/10 font-normal transition-colors hover:border-foreground/25",
        modifiers.today && "ring-1 ring-inset ring-primary/50",
        modifiers.outside && "text-muted-foreground opacity-40",
        !inRange && "pointer-events-none border-transparent text-muted-foreground/40",
        className,
      )}
      onClick={() => router.push(`${hrefBase}/${dateKey}`)}
      {...props}
      // After the spread: react-day-picker passes its own `style` (often
      // undefined), which would otherwise wipe the fill. Green / red intensity is
      // normalised against the trader's own history (90th-percentile |net
      // result|); breakeven is pale yellow.
      style={{ ...props.style, backgroundColor: dayFill(classified) }}
      // Extends react-day-picker's own date label with the day's result.
      aria-label={`${props["aria-label"] ?? day.date.getDate()}${cls === "NONE" ? "" : `, ${DAY_LABEL[cls]}${valueLabel && cls !== "PENDING" && cls !== "BREAKEVEN" ? ` ${valueLabel}` : ""}`}`}
      disabled={!inRange || props.disabled}
    >
      <span className="text-sm tabular-nums">{day.date.getDate()}</span>
      {entry && entry.executedTradeCount > 0 && (
        <>
          <span aria-hidden="true" className="text-[10px] font-semibold leading-none sm:hidden">
            {cls === "PROFIT" ? "+" : cls === "LOSS" ? "−" : cls === "BREAKEVEN" ? "BE" : cls === "PENDING" ? "Open" : null}
          </span>
          <span className={cn("hidden max-w-full truncate px-0.5 text-[10px] font-semibold leading-none tabular-nums sm:block", DAY_TEXT[cls])}>
            {valueLabel}
          </span>
          <span className="hidden text-[9px] leading-none text-muted-foreground sm:block">
            {entry.executedTradeCount} trade{entry.executedTradeCount === 1 ? "" : "s"}
          </span>
        </>
      )}
      {entry && entry.cancelledCount > 0 && (
        <span className="hidden text-[8px] leading-none text-muted-foreground/60 sm:block">
          {entry.cancelledCount} cancelled
        </span>
      )}
      {missed > 0 && (
        <span className="hidden text-[8px] leading-none text-warning/80 sm:block">{missed} missed</span>
      )}
      {hasNote && <span className="absolute top-1.5 right-1.5 size-1 rounded-full bg-primary" />}
      {closed && (
        <span className="absolute top-1 left-1 size-1.5 rounded-full bg-foreground/60" aria-label="Completed day" title="Completed day" />
      )}
    </Button>
  );
}
