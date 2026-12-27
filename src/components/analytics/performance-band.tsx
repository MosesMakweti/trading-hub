import {
  averageWinner,
  averageLoser,
  winRate,
  profitFactor,
  type TradeMetricInput,
} from "@/domain/performance/metrics";
import { pnlStats } from "@/domain/performance/pnl-stats";
import type { ReactNode } from "react";
import type { getAnalyticsData } from "@/server/services/analytics.service";
import { fmtR } from "@/lib/analytics-format";
import "./performance-band.css";

type Ledger = Awaited<ReturnType<typeof getAnalyticsData>>["trading"];
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", signDisplay: "exceptZero" });
export function ResultFocus({
  label,
  value,
  sign,
  children,
}: {
  label: string;
  value: ReactNode;
  sign?: number;
  children?: ReactNode;
}) {
  return (
    <div className="result-focus">
      <div>{label}</div>
      <strong className="money" data-result={Math.sign(sign ?? 0)}>
        {value}
      </strong>
      {children}
    </div>
  );
}
export function RateDial({ rate }: { rate: number | null }) {
  return (
    <svg viewBox="0 0 40 40" className="rate-dial" aria-hidden="true">
      <circle cx="20" cy="20" r="17" opacity=".18" />
      <circle cx="20" cy="20" r="17" pathLength="100" strokeDasharray={`${rate ?? 0} 100`} />
    </svg>
  );
}
type Outcomes = { wins: number; losses: number; flat?: number; rate: number | null };
export function OutcomeBar({ wins, losses, flat }: Omit<Outcomes, "rate">) {
  const total = wins + losses + (flat ?? 0);
  return (
    <div className="metric-track outcome-bar" title="Trade count by outcome">
      <i style={{ width: (wins / (total || 1)) * 100 + "%" }} />
      <span>{wins}W</span>
      {flat != null && <span>{flat} BE</span>}
      <span>{losses}L</span>
    </div>
  );
}
type Props = Outcomes & { winner: number | null; loser: number | null; factor: number | null; ledger?: Ledger };
export function PerformanceBand({ winner, loser, factor, ledger: d, ...results }: Props) {
  const gains = d?.catalog.filter((t) => t.pnl != null && t.pnl > 0).length ?? 0;
  const losses = d ? d.closedTrades - gains - d.breakevenTrades : 0;
  const win = d ? (gains ? d.grossProfit / gains : null) : winner;
  const loss = d ? (losses ? d.grossLoss / losses : null) : loser;
  const max = Math.max(Math.abs(win ?? 0), Math.abs(loss ?? 0)) || 1;
  const limit = Math.max(3, Math.ceil(winner ?? 0));
  return (
    <div className="metric-container">
      <div className="metric-band">
        <article>
          <div>
            Avg win RR <small>PF {factor?.toFixed(2) ?? "—"}</small>
          </div>
          <b>{fmtR(winner)}</b>
          <div className="rr-range">
            {winner != null && <i style={{ width: (Math.max(0, winner) / limit) * 100 + "%" }} />}
          </div>
          <div>
            <small>0R · Avg loss {fmtR(loser)}</small>
            <small>{limit}R</small>
          </div>
        </article>
        <article className="rate-summary">
          <div>
            Win rate <small>Finalised R</small>
          </div>
          <div>
            <RateDial rate={results.rate} />
            <div className="min-w-0 flex-1">
              <b>{results.rate == null ? "—" : results.rate.toFixed(1) + "%"}</b>
              <OutcomeBar {...results} />
            </div>
          </div>
        </article>
        <article>
          <div>
            Avg win / loss <small>{d ? "USD" : "R"}</small>
          </div>
          {[win, loss].map((value, i) => (
            <div key={i} className="metric-track" data-loss={!!i}>
              <i style={{ width: (Math.abs(value ?? 0) / max) * 100 + "%" }} />
              <span>{i ? "Loss" : "Win"}</span>
              <span className={d ? "money" : undefined}>
                {value == null ? "—" : d ? money.format(value) : fmtR(value)}
              </span>
            </div>
          ))}
        </article>
      </div>
    </div>
  );
}
export function LedgerFocus({
  ledger: d,
  label,
  children,
}: {
  ledger: Ledger;
  label: string;
  children?: ReactNode;
}) {
  const wins = d.catalog.filter((t) => t.pnl != null && t.pnl > 0).length;
  return (
    <ResultFocus
      label={label}
      sign={d.netPnl}
      value={
        d.closedTrades ? money.format(d.netPnl) : d.totalTrades ? "Awaiting settlement" : "No trades in range"
      }
    >
      {d.closedTrades > 0 && (
        <small className="settlement-split">
          USD · {wins}W / {d.breakevenTrades} BE / {d.closedTrades - wins - d.breakevenTrades}L
        </small>
      )}
      {children}
    </ResultFocus>
  );
}
export function TradePerformance({ rows }: { rows: (TradeMetricInput & { net?: number | null })[] }) {
  const measured = rows.filter((t) => t.actualRR != null);
  const dollars = rows.flatMap((t) => (t.net == null ? [] : [t.net]));
  const sum = pnlStats(dollars).netPnl;
  return (
    <>
      {dollars.length > 0 && (
        <ResultFocus
          label={
            "Performance account · " +
            dollars.length +
            (dollars.length === 1 ? " settled trade" : " settled trades") +
            " in selection"
          }
          value={money.format(sum)}
          sign={sum}
        />
      )}
      {!!measured.length && (
        <PerformanceBand
          wins={measured.filter((t) => t.actualRR! > 0).length}
          losses={measured.filter((t) => t.actualRR! < 0).length}
          flat={measured.filter((t) => t.actualRR === 0).length}
          winner={averageWinner(measured)}
          loser={averageLoser(measured)}
          rate={winRate(measured)}
          factor={profitFactor(measured)}
        />
      )}
    </>
  );
}
