"use client";
import { TradePerformance } from "@/components/analytics/performance-band";
import { InstrumentLabel } from "@/components/brand/instrument-glyph";
import Link from "next/link";
import { useState } from "react";
import type { AuditTradeDTO } from "@/types/trade-audit";
import { settledRows, edgeStats } from "@/domain/trade-audit/edge";
import { fmtR, toneOf } from "./audit-context";

const dimensions = {
  setupName: "Setup",
  assetSymbol: "Instrument",
  session: "Session",
  marketContext: "Market context",
  direction: "Side",
  strategyName: "Strategy",
};
type Dimension = keyof typeof dimensions;
export type ResultLink = {
  id: string;
  name: string;
  strategyId: string | null;
  strategyVersionSnapshot: number | null;
};
export function EdgeEvidence({
  trades,
  tests,
}: {
  trades: AuditTradeDTO[];
  tests: ResultLink[];
}) {
  const [dimension, choose] = useState<Dimension>("assetSymbol");
  const closed = settledRows(trades);
  const all = edgeStats(closed);
  const groups = new Map<string, typeof closed>();
  const flags = new Map<string, number>();
  for (const t of closed) {
    const key = t[dimension]?.trim() || "Unrecorded";
    const bucket = groups.get(key) ?? [];
    bucket.push(t);
    groups.set(key, bucket);
    for (const flag of t.systemFlags)
      flags.set(flag.label, (flags.get(flag.label) ?? 0) + 1);
  }
  const breakdown = Array.from(groups, ([label, records]) => ({
    label,
    records,
    ...edgeStats(records),
  })).sort((a, b) => b.net! - a.net!);
  const extent = Math.max(0.01, ...breakdown.map((g) => Math.abs(g.net!)));
  const repeated = breakdown.filter(
    (g) => g.count >= 2 && g.label !== "Unrecorded",
  );
  const best = repeated.find((g) => g.mean! > 0);
  const weak = repeated
    .slice()
    .reverse()
    .find((g) => g.mean! < 0);
  const flag = [...flags].sort((a, b) => b[1] - a[1])[0];
  return (
    <section className="edge-evidence" aria-label="Settled performance">
      <div className="edge-data">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2>Performance by group</h2>
          <select
            aria-label="Group trades by"
            value={dimension}
            onChange={(e) => choose(e.target.value as Dimension)}
          >
            {Object.entries(dimensions).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
        {!!closed.length&&<TradePerformance rows={closed.map(t=>({...t,actualRR:t.realizedR}))}/>}
        <dl>
          {[
            ["Settled R", fmtR(all.net)],
            ["Win rate", all.rate == null ? "—" : all.rate.toFixed(1) + "%"],
            ["Expectancy", fmtR(all.mean)],
            ["Profit factor", all.factor?.toFixed(2) ?? "—"],
            ["Max drawdown", fmtR(all.drawdown == null ? null : -all.drawdown)],
          ].map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p>
          {all.count} settled trades with R · Entry order · Profit factor
          requires a loss.
        </p>
        {dimension === "marketContext" && (
          <p>
            Grouped by exact journal notes. Older saved weeks may lack this
            field.
          </p>
        )}
        {!closed.length && (
          <p>
            No settled R for this selection. Change the week or check the
            journal.
          </p>
        )}
        {breakdown.map((g) => (
          <details key={dimension + g.label}>
            <summary>
              <span>{dimension==="assetSymbol"&&g.label!=="Unrecorded"?<InstrumentLabel symbol={g.label}/>:g.label}</span>
              <small>
                {g.count} {g.count === 1 ? "trade" : "trades"} ·{" "}
                {g.rate?.toFixed(0)}% wins
              </small>
              <strong className={toneOf(g.net)}>{fmtR(g.net)}</strong>
              <i
                aria-hidden
                style={{
                  width: (Math.abs(g.net!) / extent) * 100 + "%",
                  background: g.net! < 0 ? "var(--danger)" : "var(--success)",
                }}
              />
            </summary>
            <p>
              Expectancy {fmtR(g.mean)} · Profit factor{" "}
              {g.factor?.toFixed(2) ?? "—"}
            </p>
            {g.records.map((t) =>
              t.journalUnavailable ? (
                <p key={t.id}>
                  <InstrumentLabel symbol={t.assetSymbol} /> · {t.dateKey} · {fmtR(t.realizedR)} · Snapshot
                  only
                </p>
              ) : (
                <Link
                  className="edge-row"
                  key={t.id}
                  href={`/journal/${t.dateKey}/trades/${t.id}`}
                >
                  <span>
                    <InstrumentLabel symbol={t.assetSymbol} /> · {t.direction} · {t.dateKey} {t.entryTime}
                  </span>
                  <b>{fmtR(t.realizedR)} ↗</b>
                </Link>
              ),
            )}
          </details>
        ))}
      </div>
      <aside>
        <span className="suite-label">Review focus</span>
        <h2>
          {weak
            ? "Review negative expectancy"
            : best
              ? "Check what worked"
              : "Gather more evidence"}
        </h2>
        {weak && (
          <p>
            <b>{weak.label}</b> averaged {fmtR(weak.mean)} across {weak.count}{" "}
            trades. Compare entries and stop placement before changing the
            setup.
          </p>
        )}
        {best && (
          <p>
            <b>{best.label}</b> averaged {fmtR(best.mean)} across {best.count}{" "}
            trades. Check whether the same entry criteria held across sessions.
          </p>
        )}
        {flag && flag[1] > 1 && (
          <p>
            Repeated flag · {flag[0]} ({flag[1]} trades). Check the audit notes
            below.
          </p>
        )}
        {!weak && !best && (
          <p>
            Look for at least two settled trades with the same recorded{" "}
            {dimensions[dimension].toLowerCase()}. Try another grouping or
            review the week below.
          </p>
        )}
        <p>One week is a small sample. Test any change separately.</p>
        <Link href="/backtesting/lab">Test a variation →</Link>
        {tests.length > 0 && (
          <>
            <h3>Recent simulations · Same strategy</h3>
            {tests.map((t) => (
              <Link key={t.id} href={`/backtesting/lab/results/${t.id}`}>
                {t.name}{" "}
                {t.strategyVersionSnapshot != null &&
                  "· v" + t.strategyVersionSnapshot}{" "}
                ↗
              </Link>
            ))}
          </>
        )}
      </aside>
    </section>
  );
}
