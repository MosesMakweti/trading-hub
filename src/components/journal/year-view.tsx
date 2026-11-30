"use client";

import { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { localDateToKey, formatDateKeyShort } from "@/lib/date";
import { formatRR, formatSignedCurrency } from "@/components/journal/workspace/workspace-ui";
import type { ClassifiedDay, DayPerformanceClass } from "@/domain/performance/day-performance";
import { DAY_LABEL, DAY_LEGEND, DAY_TEXT, dayFill } from "@/components/viz/day-performance-style";

interface DailyPerformance {
  executedTradeCount: number;
  cancelledCount: number;
  totalRealizedR: number;
  totalPnl: number;
  wins: number;
  losses: number;
}

type DayState = DayPerformanceClass | "FUTURE";

interface DayCell {
  day: number;
  dateKey: string;
  state: DayState;
  classified: ClassifiedDay | undefined;
  isToday: boolean;
  entry: DailyPerformance | undefined;
}

interface MonthData {
  index: number;
  name: string;
  totalR: number;
  leadingBlanks: number;
  cells: DayCell[];
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function buildMonths(
  year: number,
  dailyPerformance: Map<string, DailyPerformance>,
  classifiedDays: Map<string, ClassifiedDay>,
  isAvailable: (dateKey: string) => boolean,
  todayKey: string | null,
): MonthData[] {
  return MONTH_NAMES.map((name, index) => {
    const daysInMonth = new Date(year, index + 1, 0).getDate();
    const leadingBlanks = new Date(year, index, 1).getDay();

    let totalR = 0;
    const cells: DayCell[] = [];
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateKey = `${year}-${pad(index + 1)}-${pad(day)}`;
      const entry = dailyPerformance.get(dateKey);
      const isFuture = !isAvailable(dateKey);
      const classified = classifiedDays.get(dateKey);
      const state: DayState = isFuture ? "FUTURE" : (classified?.performance.class ?? "NONE");
      if (entry) totalR += entry.totalRealizedR;
      cells.push({ day, dateKey, state, classified, isToday: todayKey != null && dateKey === todayKey, entry });
    }

    return { index, name, totalR, leadingBlanks, cells };
  });
}

// Fills come from the shared day-performance style (intensity-normalised
// green/red, pale-yellow breakeven); empty and future days get a faint wash.
const EMPTY_BG: Partial<Record<DayState, string>> = {
  NONE: "bg-foreground/[0.05]",
  PENDING: "bg-foreground/[0.05]",
  FUTURE: "bg-foreground/[0.02]",
};
const FUTURE_TEXT = "text-muted-foreground/25";

function YearDayCell({ cell, onSelectDay, showPnl }: { cell: DayCell; onSelectDay: (dateKey: string) => void; showPnl: boolean }) {
  const base = cn(
    "flex aspect-square items-center justify-center rounded-sm text-[9px] leading-none tabular-nums transition-[box-shadow] hover:ring-1 hover:ring-inset hover:ring-foreground/25",
    EMPTY_BG[cell.state],
    cell.state === "FUTURE" ? FUTURE_TEXT : cell.state === "NONE" || cell.state === "PENDING" ? "text-muted-foreground/50" : DAY_TEXT[cell.state],
    cell.isToday && "ring-1 ring-inset ring-primary/60",
  );

  if (cell.state === "FUTURE") {
    return (
      <div aria-hidden className={base}>
        {cell.day}
      </div>
    );
  }

  const { entry } = cell;
  const hasTrades = !!entry && entry.executedTradeCount > 0;

  return (
    <Tooltip>
      <TooltipTrigger
        type="button"
        style={{ backgroundColor: dayFill(cell.classified) }}
        onClick={() => onSelectDay(cell.dateKey)}
        className={cn(base, "cursor-pointer font-medium")}
        aria-label={`${formatDateKeyShort(cell.dateKey)}, ${DAY_LABEL[cell.state]}${hasTrades ? `, ${formatRR(entry.totalRealizedR)}` : ""}`}
      >
        {cell.day}
      </TooltipTrigger>
      <TooltipContent side="top">
        <div className="space-y-0.5">
          <div className="font-medium">{formatDateKeyShort(cell.dateKey)}</div>
          <div className="text-[11px] opacity-90">
            {hasTrades
              ? `${formatRR(entry.totalRealizedR)}${showPnl ? ` (${formatSignedCurrency(entry.totalPnl)})` : ""} · ${entry.executedTradeCount} trade${entry.executedTradeCount === 1 ? "" : "s"} · ${entry.wins}W / ${entry.losses}L`
              : entry && entry.cancelledCount > 0
                ? `No executed trades · ${entry.cancelledCount} cancelled`
                : "No trades"}
          </div>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

export function YearView({
  year,
  dailyPerformance,
  classifiedDays,
  onSelectMonth,
  onSelectDay,
  onChangeYear,
  isDayAvailable,
  todayKey: liveTodayKey,
  unavailableLabel = "Upcoming",
  showPnl = true,
}: {
  year: number;
  dailyPerformance: Map<string, DailyPerformance>;
  /** Shared day classification + intensity (`classifyDays`). */
  classifiedDays: Map<string, ClassifiedDay>;
  onSelectMonth: (monthIndex: number) => void;
  onSelectDay: (dateKey: string) => void;
  onChangeYear: (year: number) => void;
  /** Backtesting (Stage 5): which dates belong to the run; defaults to "not in
   *  the future" (the live Journal). Unavailable days render muted/inert. */
  isDayAvailable?: (dateKey: string) => boolean;
  /** The trader's "today" for the live Journal (server-computed); falls back to the browser calendar. */
  todayKey?: string;
  unavailableLabel?: string;
  showPnl?: boolean;
}) {
  const todayKey = useMemo(() => (isDayAvailable ? null : (liveTodayKey ?? localDateToKey(new Date()))), [isDayAvailable, liveTodayKey]);
  const months = useMemo(
    () => buildMonths(year, dailyPerformance, classifiedDays, isDayAvailable ?? ((key) => key <= (todayKey ?? localDateToKey(new Date()))), todayKey),
    [year, dailyPerformance, classifiedDays, isDayAvailable, todayKey],
  );

  return (
    <div className="glass space-y-5 rounded-2xl p-4">
      <div className="flex items-center justify-center gap-4">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Previous year"
          onClick={() => onChangeYear(year - 1)}
        >
          <ChevronLeft />
        </Button>
        <span className="text-sm font-medium">{year}</span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Next year"
          onClick={() => onChangeYear(year + 1)}
        >
          <ChevronRight />
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {months.map((m) => (
          <div key={m.index} className="rounded-xl border border-foreground/10 bg-background/40 p-3">
            <button
              type="button"
              onClick={() => onSelectMonth(m.index)}
              className="mb-2 flex w-full items-center justify-between gap-2 rounded-md px-1 py-0.5 text-left transition-colors hover:bg-accent"
            >
              <span className="text-sm font-medium">{m.name}</span>
              {m.totalR !== 0 && (
                <span
                  className={cn(
                    "text-xs font-semibold tabular-nums",
                    m.totalR > 0 ? "text-success" : "text-danger",
                  )}
                >
                  {formatRR(m.totalR)}
                </span>
              )}
            </button>

            <div className="grid grid-cols-7 gap-[3px] px-1">
              {WEEKDAY_LABELS.map((label, i) => (
                <span
                  key={`${m.index}-wd-${i}`}
                  className="text-center text-[8px] leading-none text-muted-foreground"
                >
                  {label}
                </span>
              ))}
              {Array.from({ length: m.leadingBlanks }).map((_, i) => (
                <div key={`${m.index}-blank-${i}`} />
              ))}
              {m.cells.map((cell) => (
                <YearDayCell key={cell.dateKey} cell={cell} onSelectDay={onSelectDay} showPnl={showPnl} />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-t border-foreground/10 pt-3">
        {DAY_LEGEND.map(({ cls, fill }) => (
          <div key={cls} className="flex items-center gap-1.5">
            <span className={cn("size-2.5 rounded-sm", !fill && "bg-foreground/10")} style={{ backgroundColor: fill }} />
            <span className="text-[11px] text-muted-foreground">{DAY_LABEL[cls]}</span>
          </div>
        ))}
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-foreground/5" />
          <span className="text-[11px] text-muted-foreground">{unavailableLabel}</span>
        </div>
        <span className="text-[11px] text-muted-foreground/70">Deeper colour = bigger day for you</span>
      </div>
    </div>
  );
}
