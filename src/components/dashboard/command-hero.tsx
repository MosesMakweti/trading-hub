import Link from "next/link";
import { LayoutDashboard, Plus, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { HeroStat, HeroStatGrid, ModuleHero } from "@/components/brand/module-hero";
import { periodTotals, recentDailySeries, type DailyPnlLike } from "@/domain/performance/periods";

function money(n: number, signed = false) {
  const s = Math.abs(n).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  if (!signed) return n < 0 ? `−${s}` : s;
  return n > 0 ? `+${s}` : n < 0 ? `−${s}` : s;
}
const tone = (n: number): "profit" | "loss" | "muted" => (n > 0 ? "profit" : n < 0 ? "loss" : "muted");

/**
 * Dashboard hero — the financial command centre's entrance. Every figure is
 * real and sourced from the Performance Account (the virtual track record
 * every dashboard metric derives from), never mixed with broker balances:
 *   balance / net P&L (range) → getAnalyticsData's dollar fields
 *   today / week / month      → listDailyPnl (the calendar's ledger)
 *   30-day bars               → the same ledger, zero-filled
 */
export function CommandHero({
  name,
  dateLabel,
  todayKey,
  balance,
  rangeNetPnl,
  rangeLabel,
  dailyPnl,
  accountCount,
}: {
  name: string | null;
  dateLabel: string;
  todayKey: string;
  balance: number;
  rangeNetPnl: number;
  rangeLabel: string;
  dailyPnl: DailyPnlLike[];
  accountCount: number;
}) {
  const t = periodTotals(dailyPnl, todayKey);
  const series = recentDailySeries(dailyPnl, todayKey, 30);
  return (
    <ModuleHero
      scene="command"
      eyebrow="Command centre"
      icon={LayoutDashboard}
      title={
        <>
          Welcome back{name ? <>, {name}</> : null}
        </>
      }
      description={dateLabel}
      actions={
        <>
          <Button nativeButton={false} render={<Link href="/today" />} className="bg-white text-[#0e3f94] hover:bg-white/90 dark:bg-white dark:text-brand-midnight">
            <Sun /> Open Today
          </Button>
          <Button nativeButton={false} render={<Link href={`/journal/${todayKey}/trades/new`} />} variant="outline" className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white dark:border-white/20 dark:bg-white/10 dark:hover:bg-white/20">
            <Plus /> Log trade
          </Button>
          <Link href="/accounts" className="ml-1 text-sm text-white/70 underline-offset-4 hover:text-white hover:underline">
            {accountCount === 0 ? "Connect a broker account" : `${accountCount} broker account${accountCount === 1 ? "" : "s"}`}
          </Link>
        </>
      }
      aside={<PnlBars series={series} />}
    >
      <HeroStatGrid>
        <HeroStat
          label="Performance Account"
          value={money(balance)}
          size="xl"
          caption={
            <>
              <span className={rangeNetPnl > 0 ? "text-[#7ee2b8]" : rangeNetPnl < 0 ? "text-[#ff9a94]" : undefined}>{money(rangeNetPnl, true)}</span> net · {rangeLabel}
            </>
          }
        />
        <HeroStat label="Today" value={money(t.today.pnl, true)} tone={t.today.pnl > 0 ? "highlight" : tone(t.today.pnl)} caption={`${t.today.trades} trade${t.today.trades === 1 ? "" : "s"}`} />
        <HeroStat label="This week" value={money(t.week.pnl, true)} tone={tone(t.week.pnl)} caption={`${t.week.activeDays} active day${t.week.activeDays === 1 ? "" : "s"}`} />
        <HeroStat label="This month" value={money(t.month.pnl, true)} tone={tone(t.month.pnl)} caption={`${t.month.trades} trades`} />
      </HeroStatGrid>
    </ModuleHero>
  );
}

/** Last 30 calendar days of Performance-Account P&L as diverging bars. */
function PnlBars({ series }: { series: { dateKey: string; pnl: number }[] }) {
  const max = Math.max(1, ...series.map((d) => Math.abs(d.pnl)));
  const w = 300;
  const h = 96;
  const bw = w / series.length;
  const mid = h / 2;
  const active = series.filter((d) => d.pnl !== 0).length;
  return (
    <figure className="w-[20rem] rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
      <figcaption className="mb-2 flex items-baseline justify-between text-xs text-white/70">
        <span>Daily P&amp;L · 30 days</span>
        <span className="tracking-normal normal-case tabular-nums">{active} active</span>
      </figcaption>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-24 w-full" role="img" aria-label={`Daily profit and loss for the last 30 days; ${active} days with trades`}>
        <line x1={0} x2={w} y1={mid} y2={mid} stroke="white" strokeOpacity={0.25} />
        {series.map((d, i) => {
          const bh = (Math.abs(d.pnl) / max) * (mid - 4);
          if (d.pnl === 0) return <rect key={d.dateKey} x={i * bw + bw * 0.3} y={mid - 0.75} width={bw * 0.4} height={1.5} fill="white" opacity={0.2} />;
          return (
            <rect
              key={d.dateKey}
              x={i * bw + bw * 0.18}
              y={d.pnl > 0 ? mid - bh : mid}
              width={bw * 0.64}
              height={Math.max(1.5, bh)}
              rx={1.5}
              fill={d.pnl > 0 ? (i === series.length - 1 ? "var(--tdm-lime)" : "#ffffff") : "#ff9a94"}
              opacity={d.pnl > 0 ? 0.9 : 0.85}
            >
              <title>{`${d.dateKey}: ${d.pnl > 0 ? "+" : "−"}$${Math.abs(Math.round(d.pnl)).toLocaleString("en-US")}`}</title>
            </rect>
          );
        })}
      </svg>
    </figure>
  );
}
