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
  return (
    <section className="report-hero" aria-label="Performance summary">
      <div className="report-headline">
        <div>
          <p>Performance Account · Net P&amp;L</p>
          <strong data-sign={Math.sign(d.netPnl)}>{d.closedTrades ? money.format(d.netPnl) : "—"}</strong>
          <span>
            {d.closedTrades} settled of {d.totalTrades} recorded · {o.totalExecutedTrades} executed in R reports
          </span>
        </div>
        <OutcomeRing
          wins={o.winningTrades}
          losses={o.losingTrades}
          breakeven={o.breakevenTrades}
          pending={o.pendingTrades}
        />
      </div>
      <dl>
        {stats.map(([label, value, context]) => (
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
function OutcomeRing({
  wins,
  losses,
  breakeven,
  pending,
}: {
  wins: number;
  losses: number;
  breakeven: number;
  pending: number;
}) {
  const total = wins + losses + breakeven;
  const R = 46;
  const C = 2 * Math.PI * R;
  const segs = [
    { n: wins, color: "var(--tdm-lime)", label: "Wins" },
    { n: losses, color: "#ff9a94", label: "Losses" },
    { n: breakeven, color: "rgb(255 255 255 / 0.55)", label: "Breakeven" },
  ];
  let offset = 0;
  return (
    <figure className="flex items-center gap-5 rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
      <svg
        viewBox="0 0 120 120"
        className="size-28 -rotate-90"
        role="img"
        aria-label={`${wins} wins, ${losses} losses, ${breakeven} breakeven`}
      >
        <circle cx={60} cy={60} r={R} fill="none" stroke="white" strokeOpacity={0.12} strokeWidth={12} />
        {total > 0 &&
          segs.map((s) => {
            const len = (s.n / total) * C;
            const el = (
              <circle
                key={s.label}
                cx={60}
                cy={60}
                r={R}
                fill="none"
                stroke={s.color}
                strokeWidth={12}
                strokeDasharray={`${Math.max(0, len - 2)} ${C}`}
                strokeDashoffset={-offset}
              />
            );
            offset += len;
            return el;
          })}
      </svg>
      <figcaption className="space-y-1.5 text-xs">
        <div className="text-xs text-white/70">R outcomes</div>
        {segs.map((s) => (
          <div key={s.label} className="flex items-center gap-2 tabular-nums">
            <span className="size-2 rounded-full" style={{ background: s.color }} />
            <span className="w-16 text-white/75">{s.label}</span>
            <span className="font-semibold">{s.n}</span>
          </div>
        ))}
        {pending > 0 && <div className="text-white/55 tabular-nums">{pending} pending</div>}
      </figcaption>
    </figure>
  );
}
