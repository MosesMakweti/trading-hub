import { GlassSurface } from "@/components/ui/glass";
import { periodTotals, recentDailySeries, type DailyPnlLike } from "@/domain/performance/periods";
import type { DailyPerformanceSummaryDTO } from "@/server/services/close-day.service";
import { LedgerBars } from "./ledger-bars";

function usd(n: number, signed = true) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", signDisplay: signed ? "exceptZero" : "auto" });
}

export function LedgerSummary({
  todayKey,
  dailyPnl,
  days,
}: {
  todayKey: string;
  dailyPnl: DailyPnlLike[];
  days: DailyPerformanceSummaryDTO[];
}) {
  const totals = periodTotals(dailyPnl, todayKey);
  // The ledger includes pending entries. Keep its totals, but only show a result where a settlement exists.
  const settled = new Set(days.filter((d) => d.settledCount > 0 && d.settledPnl != null).map((d) => d.dateKey));
  const available = periodTotals(
    dailyPnl.filter((d) => settled.has(d.dateKey)),
    todayKey,
  );
  const counts = new Map(dailyPnl.map((d) => [d.dateKey, d.tradeCount]));
  const series = recentDailySeries(dailyPnl, todayKey, 30).map((d) => ({
    ...d,
    settled: settled.has(d.dateKey),
    tradeCount: counts.get(d.dateKey) ?? 0,
  }));
  return (
    <GlassSurface variant="solid" className="daily-performance">
      <LedgerBars days={series} />
      <dl className="dash-periods" aria-label="All accounts, calendar periods">
        {(
          [
            ["Today", totals.today, available.today.trades],
            ["This week", totals.week, available.week.trades],
            ["This month", totals.month, available.month.trades],
          ] as const
        ).map(([label, t, hasResult]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd className={hasResult ? "money" : "text-xs"} data-loss={t.pnl < 0}>
              {hasResult ? usd(t.pnl) : t.trades ? "Pending" : "No trades"}
            </dd>
            <dd className="period-count"><small>
              {t.trades} trade{t.trades === 1 ? "" : "s"}
              {t.activeDays > 0 && label !== "Today" ? " · " + t.activeDays + "d" : ""}
            </small></dd>
          </div>
        ))}
      </dl>
      <p className="text-[11px] text-muted-foreground">
        Calendar totals across all accounts · Performance Account ledger
      </p>
    </GlassSurface>
  );
}
