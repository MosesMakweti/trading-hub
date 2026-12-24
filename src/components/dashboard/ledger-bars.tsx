"use client";
import Link from "next/link";
import { useState } from "react";
import type { DailyPnlLike } from "@/domain/performance/periods";

export function LedgerBars({ days }: { days: (DailyPnlLike & { settled: boolean })[] }) {
  const [span, setSpan] = useState(30);
  const [selection, select] = useState<string | null>(null);
  const series = days.slice(-span);
  const max = Math.max(0.01, ...series.map((d) => Math.abs(d.pnl)));
  const active = series.find((d) => d.dateKey === selection);
  const count = series.filter((d) => d.tradeCount > 0).length;
  return (
    <figure className="dash-ledger">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span>Daily P&amp;L · All accounts</span>
        <span>
          {[7, 30].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={span === n}
              aria-label={"Show " + n + " days of daily P&L"}
              onClick={() => {
                setSpan(n);
                select(null);
              }}
            >
              {n}D
            </button>
          ))}
        </span>
      </figcaption>
      <div className="dash-bars" onMouseLeave={() => select(null)} onBlur={() => select(null)}>
        {series.map((d) => (
          <Link
            key={d.dateKey}
            href={"/journal/" + d.dateKey}
            aria-label={"Open journal for " + d.dateKey}
            onFocus={() => select(d.dateKey)}
            onMouseEnter={() => select(d.dateKey)}
            data-selected={selection === d.dateKey}
          >
            <span
              data-loss={d.pnl < 0}
              data-flat={!d.settled || d.pnl === 0}
              style={{
                height: !d.settled || d.pnl === 0 ? 3 : Math.max(3, (Math.abs(d.pnl) / max) * 48) + "%",
                [d.pnl >= 0 ? "bottom" : "top"]: "50%",
              }}
            />
          </Link>
        ))}
      </div>
      <div className="min-h-5 text-xs text-muted-foreground tabular-nums">
        {active ? (
          <>
            {active.dateKey} ·{" "}
            {active.tradeCount && !active.settled ? (
              "Result pending or unavailable"
            ) : active.tradeCount ? (
              <span className="money">
                {active.pnl.toLocaleString("en-US", { style: "currency", currency: "USD" })}
              </span>
            ) : (
              "No trades"
            )}
          </>
        ) : count ? (
          count + " active " + (count === 1 ? "day" : "days") + " · Select a day to open the journal"
        ) : (
          "No trades in the last " + span + " days"
        )}
      </div>
    </figure>
  );
}
