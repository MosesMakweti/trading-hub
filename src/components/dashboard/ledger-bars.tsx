"use client";
import { useIsMobile } from "@/hooks/use-mobile";
import Link from "next/link";
import { useState } from "react";
import type { DailyPnlLike } from "@/domain/performance/periods";

export function LedgerBars({ days }: { days: (DailyPnlLike & { settled: boolean })[] }) {
  const mobile = useIsMobile();
  const [override, setSpan] = useState<number>();
  const span = override ?? (mobile ? 7 : 30);
  const [selection, select] = useState<string | null>(null);
  const series = days.slice(-span);
  const max = Math.max(0.01, ...series.map((d) => Math.abs(d.pnl)));
  const hasScale = series.some((d) => d.settled && d.pnl !== 0);
  const active = series.find((d) => d.dateKey === selection) ?? series.at(-1);
  const count = series.filter((d) => d.tradeCount > 0).length;
  return (
    <figure className="dash-ledger">
      <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span>Daily P&amp;L <small>All accounts</small></span>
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
      <div className="ledger-plot">
        <div className="ledger-axis" aria-hidden="true">
          {hasScale && <span className="money">+${max.toLocaleString("en-US")}</span>}
          <span>$0</span>
          {hasScale && <span className="money">−${max.toLocaleString("en-US")}</span>}
        </div>
        <div>
          <div
            className="dash-bars"
            role="group"
            aria-label="Select a journal day"
            onPointerMove={(e) => {
              if (e.pointerType === "touch" && !e.buttons) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const d = series[Math.floor(((e.clientX - rect.left) / rect.width) * series.length)];
              if (d) select(d.dateKey);
            }}
          >
            {series.map((d, index) => (
              <button
                key={d.dateKey}
                type="button"
                aria-label={"Select " + d.dateKey}
                aria-current={active === d ? "date" : undefined}
                tabIndex={active === d ? 0 : -1}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                  e.preventDefault();
                  const next = index + (e.key === "ArrowRight" ? 1 : -1);
                  (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
                }}
                onClick={() => select(d.dateKey)}
                onFocus={() => select(d.dateKey)}
                data-selected={active === d}
              >
                <span
                  data-loss={d.pnl < 0}
                  data-flat={!d.settled || d.pnl === 0}
                  style={{
                    height: !d.settled || d.pnl === 0 ? 3 : Math.max(3, (Math.abs(d.pnl) / max) * 48) + "%",
                    [d.pnl >= 0 ? "bottom" : "top"]: "50%",
                  }}
                />
              </button>
            ))}
          </div>
          <div className="ledger-dates" aria-hidden="true">
            {series.map((day, index) => (
              <span key={day.dateKey}>{span === 7 || index % 5 === 2 ? day.dateKey.slice(5).replace("-", "/") : ""}</span>
            ))}
          </div>
        </div>
      </div>
      <div aria-live="polite" className="min-h-5 text-xs text-muted-foreground tabular-nums">
        {active ? (
          <>
            {active.dateKey} ·{" "}
            {active.tradeCount && !active.settled ? (
              "Result pending or unavailable"
            ) : active.tradeCount ? (
              <span className="money">
                {active.pnl.toLocaleString("en-US", { style: "currency", currency: "USD", signDisplay: "exceptZero" })}
              </span>
            ) : (
              "No trades"
            )}
            {active.tradeCount > 0 && (
              <span>
                {" "}
                · {active.tradeCount} {active.tradeCount === 1 ? "trade" : "trades"}
              </span>
            )}
            <Link className="day-open" href={"/journal/" + active.dateKey}>
              Open journal →
            </Link>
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
