import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { periodTotals, recentDailySeries, type DailyPnlLike } from "@/domain/performance/periods";
import { LedgerBars } from "./ledger-bars";

function usd(n: number, signed = true) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", signDisplay: signed ? "exceptZero" : "auto" });
}

export function CommandHero({
  todayKey,
  balance,
  rangeNetPnl,
  previous,
  rangeLabel,
  dailyPnl,
  account,
}: {
  todayKey: string;
  balance: number;
  rangeNetPnl: number;
  previous: number;
  rangeLabel: string;
  dailyPnl: DailyPnlLike[];
  account: string;
}) {
  const totals = periodTotals(dailyPnl, todayKey);
  const counts = new Map(dailyPnl.map((d) => [d.dateKey, d.tradeCount]));
  const series = recentDailySeries(dailyPnl, todayKey, 30).map((d) => ({ ...d, tradeCount: counts.get(d.dateKey) ?? 0 }));
  const delta = rangeNetPnl - previous;
  return (
    <section className="dash-focus" aria-label="Performance overview">
      <div className="dash-focus-top">
        <div className="min-w-0">
          <h2 className="dash-eyebrow">Net P&amp;L · {rangeLabel}</h2>
          <div key={rangeLabel + account} className="money dash-amount" data-loss={rangeNetPnl < 0}>
            {usd(rangeNetPnl)}
          </div>
          <p className="text-xs text-blue-100">
            <span className="money">{usd(delta)}</span> vs previous period
          </p>
          <Link className="mt-6 block text-sm" href="/accounts">
            <span className="text-blue-100">Performance balance</span> <strong className="money">{usd(balance, false)}</strong>{" "}
            <ArrowUpRight className="inline size-4" />
          </Link>
          <p className="mt-1 text-xs text-blue-200">{account}</p>
        </div>
        <LedgerBars days={series} />
      </div>
      <dl className="dash-periods" aria-label="All accounts, calendar periods">
        {(
          [
            ["Today", totals.today],
            ["This week", totals.week],
            ["This month", totals.month],
          ] as const
        ).map(([label, t]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd className="money" data-loss={t.pnl < 0}>
              {t.trades ? usd(t.pnl) : "—"}
            </dd>
            <small>
              {t.trades} trade{t.trades === 1 ? "" : "s"}
              {t.activeDays > 0 && label !== "Today" ? " · " + t.activeDays + "d" : ""}
            </small>
          </div>
        ))}
      </dl>
      <p className="text-[11px] text-blue-200">Calendar totals across all accounts · Performance Account ledger</p>
    </section>
  );
}
