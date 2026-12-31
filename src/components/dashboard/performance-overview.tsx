import { ArrowDownRight, ArrowUpRight, ChartNoAxesColumn, Layers, Target, Wallet } from "lucide-react";
import { Donut } from "@/components/analytics/donut";
import { GlassSurface } from "@/components/ui/glass";
import { fmtR } from "@/lib/analytics-format";
import type { getDashboardData } from "@/server/services/dashboard.service";
import { LedgerSummary } from "./command-hero";

type Dashboard = Awaited<ReturnType<typeof getDashboardData>>;
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", signDisplay: "exceptZero" });
const palette = ["var(--primary)", "var(--highlight)", "var(--viz-3)", "var(--viz-4)", "var(--viz-6)", "var(--viz-neutral)"];

export function PerformanceOverview({ data }: { data: Dashboard }) {
  const t = data.analytics.trading;
  const r = data.finalizedOverview;
  const previous = data.previousAnalytics.trading;
  const segments = t.statsByAsset.map(({ assetSymbol, totalTrades }, index) => ({
    label: assetSymbol, value: totalTrades, color: palette[index % palette.length],
  }));

  return (
    <>
      <div className="overview-figures">
        <GlassSurface className="overview-net">
          <h3><Wallet />Net P&amp;L</h3>
          <strong className="money">{t.closedTrades ? usd.format(t.netPnl) : "—"}</strong>
          {t.closedTrades && previous.closedTrades ? (
            <small><span className="money">{usd.format(t.netPnl - previous.netPnl)}</span> vs previous period</small>
          ) : <small>{t.closedTrades ? "Settled · USD" : t.totalTrades ? "Awaiting settlement" : "No trades in range"}</small>}
        </GlassSurface>
        <GlassSurface>
          <h3><Layers />Total trades</h3>
          <strong>{t.totalTrades}</strong>
          <small>{t.closedTrades} settled</small>
        </GlassSurface>
        <GlassSurface>
          <h3><Target />Win rate</h3>
          <strong>{t.winRate == null ? "—" : t.winRate.toFixed(1) + "%"}</strong>
          <small>{r.winningTrades}W · {r.losingTrades}L · {r.breakevenTrades} BE</small>
        </GlassSurface>
        <GlassSurface>
          <h3><ChartNoAxesColumn />Profit factor</h3>
          <strong>{t.profitFactor?.toFixed(2) ?? "—"}</strong>
          <small>{t.profitFactor == null ? "No ratio available" : "R gains / losses"}</small>
        </GlassSurface>
      </div>
      <div className="overview-charts">
        <LedgerSummary todayKey={data.todayKey} dailyPnl={data.dailyPnl} days={data.dailyPerformance} />
        <div className="overview-side">
          <div className="overview-averages">
            <GlassSurface variant="secondary">
              <h3><ArrowUpRight />Average win</h3>
              <strong>{fmtR(r.averageWinnerR)}</strong>
            </GlassSurface>
            <GlassSurface variant="secondary">
              <h3><ArrowDownRight />Average loss</h3>
              <strong>{fmtR(r.averageLoserR)}</strong>
            </GlassSurface>
          </div>
          <GlassSurface variant="solid" className="instrument-mix">
            <h3>Trades by instrument</h3>
            {segments.length ? (
              <Donut segments={segments} size={122} stroke={15}>
                <b>{t.totalTrades}</b><small>trades</small>
              </Donut>
            ) : <p>No instruments in this range.</p>}
          </GlassSurface>
        </div>
      </div>
    </>
  );
}
