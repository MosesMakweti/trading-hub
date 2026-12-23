"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import type { DayButton } from "react-day-picker";

import { useDashboardPrivacy } from "./privacy-mode";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { localDateToKey } from "@/lib/date";
import { classifyDays, type ClassifiedDay } from "@/domain/performance/day-performance";
import { DAY_LABEL, DAY_LEGEND, dayFill } from "@/components/viz/day-performance-style";
import { formatRR, formatSignedCurrency } from "@/components/journal/workspace/workspace-ui";
import type { DailyPerformanceSummaryDTO } from "@/server/services/close-day.service";

function describe(day: ClassifiedDay | undefined, executed: number): string | undefined {
  if (!day || day.performance.class === "NONE") return undefined;
  const { class: cls, value, basis } = day.performance;
  const amount = value == null ? "" : ` ${basis === "PNL" ? formatSignedCurrency(value) : formatRR(value)}`;
  return `${DAY_LABEL[cls]}${cls === "PENDING" ? "" : amount} · ${executed} trade${executed === 1 ? "" : "s"}`;
}

function MiniDayButton({
  day,
  modifiers,
  className,
  classified,
  executed,
  ...props
}: ComponentProps<typeof DayButton> & { classified: Map<string, ClassifiedDay>; executed: Map<string, number> }) {
  const router = useRouter();
  const dateKey = localDateToKey(day.date);
  const entry = classified.get(dateKey);
  const label = useDashboardPrivacy() ? undefined : describe(entry, executed.get(dateKey) ?? 0);

  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn(
        "aspect-square size-auto w-full border border-foreground/10 text-xs font-normal tabular-nums transition-colors hover:border-foreground/25",
        modifiers.today && "ring-1 ring-inset ring-primary/50",
        modifiers.outside && "text-muted-foreground opacity-30",
        className,
      )}
      // Same classification as the Journal (net settled P&L); flat colour here —
      // intensity is the full Journal's job.
      title={label}
      onClick={() => router.push(`/journal/${dateKey}`)}
      {...props}
      // After the spread so react-day-picker's own `style` can't wipe the fill.
      style={{ ...props.style, backgroundColor: dayFill(entry, { flat: true }) }}
      aria-label={`${props["aria-label"] ?? day.date.getDate()}${label ? `, ${label}` : ""}`}
    >
      {day.date.getDate()}
    </Button>
  );
}

/**
 * A glanceable month view for the Dashboard — the same day classification as
 * the full Journal (`classifyDays`: green profit, red loss, pale-yellow
 * breakeven, neutral no trades / still open) at a much smaller cell size.
 */
export function MiniJournalCalendar({ days }: { days: DailyPerformanceSummaryDTO[] }) {
  const router = useRouter();
  const [month, setMonth] = useState<Date>(new Date());
  const classified = useMemo(() => classifyDays(days), [days]);
  const executed = useMemo(() => new Map(days.map((d) => [d.dateKey, d.executedTradeCount])), [days]);

  return (
    <div className="glass space-y-2 rounded-xl p-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-semibold text-foreground">Journal</h3>
        <Link href="/journal" className="text-xs font-medium text-primary hover:underline">
          Open journal →
        </Link>
      </div>
      <Calendar
        month={month}
        onMonthChange={setMonth}
        onDayClick={(date) => router.push(`/journal/${localDateToKey(date)}`)}
        className="w-full max-w-none p-0 [--cell-size:2rem]"
        classNames={{ months: "relative w-full", month: "w-full", month_grid: "w-full" }}
        components={{
          DayButton: (props) => <MiniDayButton {...props} classified={classified} executed={executed} />,
        }}
      />
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
        {DAY_LEGEND.map(({ cls, fill }) => (
          <span key={cls} className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <span className={cn("size-2 rounded-sm", !fill && "bg-foreground/10")} style={{ backgroundColor: fill }} />
            {DAY_LABEL[cls]}
          </span>
        ))}
      </div>
    </div>
  );
}
