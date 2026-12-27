import { ReportVisuals } from "./report-visuals";
import { LedgerFocus } from "@/components/analytics/performance-band";
import type { CanonicalAnalyticsSummary } from "@/server/services/analytics-canonical.service";
import type { getAnalyticsData } from "@/server/services/analytics.service";
import { MIN_EXPECTANCY_SAMPLE } from "@/domain/performance/expectancy";
import { fmtR } from "@/lib/analytics-format";

export function AnalyticsHero({
  overview: o,
  trading: d,
  hasR,
}: {
  hasR: boolean;
  overview: CanonicalAnalyticsSummary["overview"];
  trading: Awaited<ReturnType<typeof getAnalyticsData>>["trading"];
}) {
  const settled = o.finalizedTrades;
  const gains = d.catalog.filter((t) => t.pnl != null && t.pnl > 0).length;
  const stats = [
    ["Realised R", hasR ? fmtR(o.totalRealizedR) : "—", settled + " finalised"],
    ["Win rate", o.winRate == null ? "—" : o.winRate.toFixed(1) + "%", "R outcomes"],
    ["Expectancy", fmtR(o.expectancy), "Per finalised trade"],
    ["Profit factor", o.profitFactor == null ? "—" : o.profitFactor.toFixed(2), "R gains / losses"],
    ["Max drawdown", d.closedTrades ? d.maxDrawdownPercent.toFixed(2) + "%" : "—", "Account peak to trough"],
  ];
  return (
    <section className="report-hero" aria-label="Performance summary">
      <LedgerFocus label="Total P&L · Performance account" ledger={d} />
      <ReportVisuals
        profit={d.grossProfit}
        loss={d.grossLoss}
        gains={gains}
        losses={d.closedTrades - gains - d.breakevenTrades}
        rate={o.winRate}
        counts={[o.winningTrades, o.losingTrades, o.breakevenTrades]}
        winner={o.averageWinnerR}
        loser={o.averageLoserR}
        factor={o.profitFactor}
      />
      <div className="optic-foot">
        {d.closedTrades} settled of {d.totalTrades} recorded · {o.totalExecutedTrades} executed in R reports ·{" "}
        {o.pendingTrades} pending R
      </div>
      <dl>
        {stats
          .filter(([name]) => name !== "Win rate")
          .map(([label, value, context]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
              <dd>{context}</dd>
            </div>
          ))}
      </dl>
      {settled < MIN_EXPECTANCY_SAMPLE && (
        <p className="report-sample">
          {settled
            ? `Small sample · ${settled} of ${MIN_EXPECTANCY_SAMPLE} finalised trades for a more reliable expectancy estimate.`
            : "No finalised R outcomes. Settle a trade with a known R result to see win rate and expectancy."}
        </p>
      )}
    </section>
  );
}
