"use client";
import { InstrumentLabel } from "@/components/brand/instrument-glyph";
import { useState } from "react";
import type { BacktestResultsDTO } from "@/server/services/simulation/sim-study.service";
import {
  fmtMoney,
  fmtR,
  fmtWallClock,
  pnlTone,
  CLOSE_REASON_LABEL,
} from "./format";
export function TradeInspector({
  trades,
  currency,
}: Pick<BacktestResultsDTO, "trades" | "currency">) {
  const [query, search] = useState(""),
    [side, filter] = useState(""),
    [order, sort] = useState("Recent"),
    [count, limit] = useState(30);
  const rows = trades.filter(
    (t) =>
      (!side || t.side === side) &&
      t.symbol.toLowerCase().includes(query.trim().toLowerCase()),
  );
  if (order === "Recent") rows.reverse();
  if (order === "Best" || order === "Worst")
    rows.sort(
      (a, b) => (Number(b.net) - Number(a.net)) * (order === "Best" ? 1 : -1),
    );
  return (
    <section className="bt-inspect" id="executions">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h2 className="mr-auto">Closed trades · {rows.length}</h2>
        <input
          type="search"
          aria-label="Filter symbol"
          placeholder="Find instrument"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Direction"
          value={side}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">Both sides</option>
          <option value="BUY">Long</option>
          <option value="SELL">Short</option>
        </select>
        <select
          aria-label="Trade order"
          value={order}
          onChange={(e) => sort(e.target.value)}
        >
          <option value="Recent">Latest close</option>
          <option value="First">Earliest close</option>
          <option value="Best">Highest net</option>
          <option value="Worst">Lowest net</option>
        </select>
      </div>
      {!rows.length && (
        <p className="text-sm text-muted-foreground">
          {trades.length
            ? "No matching trades."
            : "No closed positions in this session."}
        </p>
      )}
      {rows.slice(0, count).map((t) => (
        <details key={t.id}>
          <summary>
            <strong>
              <InstrumentLabel symbol={t.symbol} /> · {t.side === "BUY" ? "Long" : "Short"}
            </strong>
            <span>{fmtWallClock(t.closed)}</span>
            <span className={pnlTone(t.net)}>
              {fmtMoney(t.net, currency, { sign: true })}
            </span>
            <span>{fmtR(t.r)}</span>
          </summary>
          <div className="rounded-xl bg-muted/40 p-4 mb-4 text-sm">
            <dl className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries({
                "Opened · server": fmtWallClock(t.opened),
                "Entry price": t.entry,
                Quantity: t.quantity,
                Duration: t.minutes == null ? null : t.minutes + " min",
                "Initial stop": t.initialStop,
                "Last stop": t.stop,
                Target: t.target,
                "Net after costs": fmtMoney(t.net, currency),
              }).map(([key, v]) => (
                <div key={key}>
                  <dt className="text-xs text-muted-foreground">{key}</dt>
                  <dd className="font-mono">{v ?? "—"}</dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-4">Exit fills · server time</h3>
            {!t.exits.length && "—"}
            {t.exits.map((f, i) => (
              <p key={i} className="font-mono text-xs py-2">
                {fmtWallClock(f.time)} · {f.quantity} @ {f.price} ·{" "}
                {CLOSE_REASON_LABEL[f.reason] ?? f.reason}
              </p>
            ))}
          </div>
        </details>
      ))}
      {rows.length > count && (
        <button className="p-2 text-primary" onClick={() => limit(count + 30)}>
          Show more trades
        </button>
      )}
    </section>
  );
}
