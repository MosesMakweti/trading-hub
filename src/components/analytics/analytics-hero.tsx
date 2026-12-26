import type { CanonicalAnalyticsSummary } from "@/server/services/analytics-canonical.service";
import type { getAnalyticsData } from "@/server/services/analytics.service";
import { MIN_EXPECTANCY_SAMPLE } from "@/domain/performance/expectancy";
import { fmtR } from "@/lib/analytics-format";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", signDisplay: "exceptZero" });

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
  const stats = [
    ["Realised R", hasR ? fmtR(o.totalRealizedR) : "—", settled + " finalised"],
    ["Win rate", o.winRate == null ? "—" : o.winRate.toFixed(1) + "%", "R outcomes"],
    ["Expectancy", fmtR(o.expectancy), "Per finalised trade"],
    ["Profit factor", o.profitFactor == null ? "—" : o.profitFactor.toFixed(2), "R gains / losses"],
    ["Max drawdown", d.closedTrades ? d.maxDrawdownPercent.toFixed(2) + "%" : "—", "Account peak to trough"],
  ];
  const gains = d.catalog.filter((t) => t.pnl != null && t.pnl > 0).length;
  const losses = d.closedTrades - gains - d.breakevenTrades;
  const win = gains ? d.grossProfit / gains : null;
  const loss = losses ? d.grossLoss / losses : null;
  const peak = Math.max(win ?? 0, Math.abs(loss ?? 0)) || 1;
  const limit = Math.max(3, Math.ceil(o.averageWinnerR ?? 0));
  return (
    <section className="report-hero" aria-label="Performance summary">
      <div className="optic-grid">
        <article>
          <header>
            Total P&amp;L <span>Performance account</span>
          </header>
          <strong>{d.closedTrades ? money.format(d.netPnl) : "—"}</strong>
          <div className="optic-track" title="Share of settled trades by outcome">
            <i style={{ width: (gains / (d.closedTrades || 1)) * 100 + "%" }} />
            <span>{gains}W</span>
            <span>{d.breakevenTrades} BE</span>
            <span>{losses}L</span>
          </div>
        </article>
        <article>
          <header>
            Win rate <span>Finalised R</span>
          </header>
          <div className="optic-rate">
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <circle cx="20" cy="20" r="17" opacity=".15" />
              <circle cx="20" cy="20" r="17" pathLength="100" strokeDasharray={`${o.winRate ?? 0} 100`} />
            </svg>
            <div>
              <strong>{stats[1][1]}</strong>
              <small>
                {o.winningTrades}W · {o.losingTrades}L · {o.breakevenTrades} BE
              </small>
            </div>
          </div>
        </article>
        <article>
          <header>
            Avg win RR <span>PF {stats[3][1]}</span>
          </header>
          <strong>{fmtR(o.averageWinnerR)}</strong>
          <div className="optic-scale">
            {o.averageWinnerR != null && <i style={{ width: (o.averageWinnerR / limit) * 100 + "%" }} />}
          </div>
          <small>
            0R <span style={{ float: "right" }}>{limit}R</span> · Avg loss {fmtR(o.averageLoserR)}
          </small>
        </article>
        <article>
          <header>
            Avg win / loss <span>USD</span>
          </header>
          {[win, loss].map((value, i) => (
            <div className="optic-track" key={i}>
              <i style={{ width: (Math.abs(value ?? 0) / peak) * 100 + "%" }} />
              <span>{i ? "Loss" : "Win"}</span>
              <span>{value == null ? "—" : money.format(value)}</span>
            </div>
          ))}
        </article>
      </div>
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
