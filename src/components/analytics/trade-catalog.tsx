"use client";
import { InstrumentLabel } from "@/components/brand/instrument-glyph";
import { GlassToolbar } from "@/components/ui/glass";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Merge, FileDown, LayoutGrid, List, Search, ArrowUpRight } from "lucide-react";
import { fmtR } from "@/lib/analytics-format";
import type { getAnalyticsData } from "@/server/services/analytics.service";
type Rows = Awaited<ReturnType<typeof getAnalyticsData>>["trading"]["catalog"];
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", signDisplay: "exceptZero" });
const day = new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" });
function download(rows: Rows) {
  const fields = [
    "date",
    "time",
    "symbol",
    "side",
    "strategy",
    "setup",
    "session",
    "status",
    "pnl",
    "r",
    "id",
  ] as const;
  const csv = [
    fields.join(","),
    ...rows.map((row) =>
      fields
        .map((key) => {
          const v = row[key];
          const text = typeof v === "string" && /^\s*[=+@-]/.test(v) ? "'" + v : String(v ?? "");
          return '"' + text.replaceAll('"', '""') + '"';
        })
        .join(","),
    ),
  ].join("\r\n");
  const link = document.createElement("a");
  link.download = "performance-trades.csv";
  link.href = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export function TradeCatalog({ rows, children }: { rows: Rows; children: ReactNode }) {
  const [query, setQuery] = useState("");
  const [grid, setGrid] = useState(true);
  const [merge, setMerge] = useState(false);
  const [limit, setLimit] = useState(30);
  const visible = rows.filter((t) =>
    [t.symbol, t.side, t.setup, t.strategy, t.session, t.status, t.date]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const dates = new Map<string, Map<string, Rows>>();
  for (const t of visible) {
    const groups = dates.get(t.date) ?? new Map<string, Rows>();
    const key = merge ? JSON.stringify([t.symbol, t.side]) : t.id;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(t);
    dates.set(t.date, groups);
  }
  const groupCount = Array.from(dates.values()).reduce((n, groups) => n + groups.size, 0);
  const page: { date: string; entries: Rows[] }[] = [];
  let remaining = limit;
  for (const [date, groups] of dates) {
    if (!remaining) break;
    const entries = Array.from(groups.values()).slice(0, remaining);
    page.push({ date, entries });
    remaining -= entries.length;
  }
  return (
    <section id="section-trades" className="optic-catalog">
      <GlassToolbar className="report-controls" aria-label="Trade catalog controls">
        {children}
        <div className="optic-tools">
          <button aria-pressed={merge} onClick={() => setMerge(!merge)} title="Group by day, symbol and direction">
            <Merge />
            Merge
          </button>
          <button
            disabled={!visible.length}
            onClick={() => download(visible)}
            title="Export matching trades individually"
          >
            <FileDown />
            CSV
          </button>
          <label>
            <Search />
            <input
              type="search"
              placeholder="Search symbol, setup…"
              aria-label="Search trades"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setLimit(30);
              }}
            />
          </label>
          <div>
            {[true, false].map((g) => (
              <button
                key={String(g)}
                aria-label={g ? "Grid view" : "List view"}
                aria-pressed={grid === g}
                onClick={() => setGrid(g)}
              >
                {g ? <LayoutGrid /> : <List />}
              </button>
            ))}
          </div>
        </div>
      </GlassToolbar>
      <p role="status">
        {visible.length} matching trades · Performance account · Search affects this list and CSV only
        {merge && " · Merged by day, symbol and direction. Records and CSV stay separate."}
      </p>
      {!visible.length && (
        <p>
          {query ? (
            <button onClick={() => setQuery("")}>Clear search</button>
          ) : (
            "No trades in scope. Check filters or the date range."
          )}
        </p>
      )}
      {page.map(({ date, entries }) => {
        return (
          <section key={date}>
            <h2>
              {day.format(new Date(date))}
              <span>{entries.reduce((n, g) => n + g.length, 0)} shown</span>
            </h2>
            <div className={grid ? "optic-grid-view" : "optic-list"}>
              {entries.map((g) => {
                const t = g[0];
                const links = g.map((r) => (
                  <Link key={r.id} prefetch={false} href={`/journal/${r.date}/trades/${r.id}`}>
                    <div>
                      <b><InstrumentLabel symbol={r.symbol} /></b> <em>{r.side}</em>
                      <small>
                        {r.time}
                        {r.session && " · " + r.session}
                      </small>
                    </div>
                    <div>
                      {r.setup || r.strategy || "—"}
                      <small>{[r.setup && r.strategy, r.status].filter(Boolean).join(" · ")}</small>
                    </div>
                    <div data-profit={Math.sign(r.pnl ?? 0)}>
                      <b>{r.pnl == null ? "Pending" : usd.format(r.pnl)}</b>
                      <small>{fmtR(r.r)}</small>
                    </div>
                    <ArrowUpRight aria-hidden />
                  </Link>
                ));
                return g.length === 1 ? (
                  links
                ) : (
                  <details key={t.id}>
                    <summary>
                      <InstrumentLabel symbol={t.symbol} /> · {t.side} × {g.length} ·{" "}
                      {g.every((r) => r.pnl != null) ? usd.format(g.reduce((n, r) => n + r.pnl!, 0)) : "Pending"}
                    </summary>
                    {links}
                  </details>
                );
              })}
            </div>
          </section>
        );
      })}
      {groupCount > limit && <button onClick={() => setLimit(limit + 30)}>Show more</button>}
    </section>
  );
}
