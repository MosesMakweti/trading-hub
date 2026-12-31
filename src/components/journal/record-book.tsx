"use client";
import { TradePerformance } from "@/components/analytics/performance-band";
import { Fragment, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  LayoutGrid,
  List,
  ListFilter,
  Plus,
  Search,
  X,
} from "lucide-react";
import { EMPTY_TRADE_FILTERS, filterTrades, type FilterableTrade } from "@/domain/trades/filter";
import { tradeTimeDisplay } from "@/domain/trades/display-facts";
import { parseSymbol, formatTargetPrice } from "@/domain/trade-plan/instrument-catalog";
import { formatRR, formatPerformancePnl } from "./workspace/workspace-ui";
import { InstrumentGlyph } from "@/components/brand/instrument-glyph";
import { formatDateKeyShort } from "@/lib/date";
import type { TradeWorkspaceDTO } from "@/types/trades";

type Row = FilterableTrade &
  Pick<
    TradeWorkspaceDTO,
    | "id"
    | "tradeNumber"
    | "dateKey"
    | "executionMinutes"
    | "actualEntry"
    | "actualExit"
    | "actualStopLoss"
    | "expectedRR"
  > & {
    lifecycle: TradeWorkspaceDTO["reviewLifecycleStatus"];
    preview?: string;
    target: number | null;
    net: number | null;
    setup: string | null;
    entryModel: string | null;
    tags: string[];
    accounts: { id: string; name: string }[];
  };
const labels = {
  direction: "Direction",
  result: "Result",
  status: "Status",
  grade: "Psychology",
  asset: "Instrument",
  strategy: "Strategy",
  session: "Session",
  account: "Account",
  setup: "Setup",
  tag: "Tag",
  minAdherence: "Min. adherence",
  dateFrom: "From",
  dateTo: "To",
  search: "Search",
};
type Key = keyof typeof labels;
type Filters = Partial<Record<Key, string>>;
const distinct = (items: (string | null | undefined)[]) =>
  [...new Set(items.filter((v): v is string => !!v))].sort().map((x) => [x, x]);
const size = 25;
export function RecordBook({ rows, children, todayKey }: { rows: Row[]; children: ReactNode; todayKey: string }) {
  const calendar = useSearchParams().get("view") === "calendar";
  function setCalendar(show: boolean) {
    const url = new URL(window.location.href);
    if (show) url.searchParams.set("view", "calendar");
    else url.searchParams.delete("view");
    window.history.replaceState(null, "", url);
  }
  const [filters, setFilters] = useState<Filters>({});
  const [cards, setCards] = useState(false);
  const [sort, setSort] = useState("new");
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(todayKey);
  const options = useMemo(
    () => ({
      direction: [
        ["LONG", "Long"],
        ["SHORT", "Short"],
      ],
      result: [
        ["WIN", "Winners"],
        ["LOSS", "Losers"],
        ["BE", "Breakeven"],
        ["OPEN", "No result"],
      ],
      status: [
        ["OPEN", "Open"],
        ["CLOSED", "Closed"],
        ["REVIEWED", "Reviewed"],
      ],
      asset: distinct(rows.map((r) => r.assetSymbol)),
      strategy: distinct(rows.map((r) => r.strategyName)),
      session: distinct(rows.map((r) => r.sessionName)),
      account: Array.from(new Map(rows.flatMap((r) => r.accounts.map((a) => [a.id, a.name] as const)))),
      setup: distinct(rows.map((r) => r.setup)),
      tag: distinct(rows.flatMap((r) => r.tags)),
      grade: distinct(["A", "B", "C", "D", "F"]),
      minAdherence: ["25", "50", "75", "90", "100"].map((n) => [n, n + "%"]),
    }),
    [rows],
  );
  function change(key: Key, v: string) {
    setFilters({ ...filters, [key]: v });
    setPage(0);
  }
  const results = useMemo(() => {
    const f = {
      ...EMPTY_TRADE_FILTERS,
      search: filters.search ?? "",
      dateFrom: filters.dateFrom || null,
      dateTo: filters.dateTo || null,
      asset: filters.asset || null,
      strategy: filters.strategy || null,
      session: filters.session || null,
      minAdherence: filters.minAdherence ? Number(filters.minAdherence) : null,
    };
    const matches = filterTrades(rows, {
      ...f,
      direction: filters.direction === "LONG" || filters.direction === "SHORT" ? filters.direction : null,
      status:
        filters.status === "OPEN" || filters.status === "CLOSED" || filters.status === "REVIEWED"
          ? filters.status
          : null,
      result:
        filters.result === "WIN" || filters.result === "LOSS" || filters.result === "OPEN" ? filters.result : null,
      grade: (filters.grade || null) as typeof f.grade,
    }).filter(
      (r) =>
        (!filters.account || r.accounts.some((a) => a.id === filters.account)) &&
        (!filters.setup || r.setup === filters.setup) &&
        (!filters.tag || r.tags.includes(filters.tag)) &&
        (filters.result !== "BE" || r.actualRR === 0),
    );
    if (sort === "old") matches.reverse();
    if (sort === "high" || sort === "low")
      matches.sort((a, b) =>
        a.actualRR == null
          ? Number(b.actualRR != null)
          : b.actualRR == null
            ? -1
            : (a.actualRR - b.actualRR) * (sort === "high" ? -1 : 1),
      );
    return matches;
  }, [filters, rows, sort]);
  const active = (Object.keys(labels) as Key[]).filter((k) => filters[k]);
  const start = page * size;
  const visible = results.slice(start, start + size);
  const clear = () => {
    setFilters({});
    setPage(0);
  };
  function move(n: number) {
    setPage(n);
    document.getElementById("history-title")?.focus();
  }
  return (
    <section className="journal-ledger">
      <div className="j-top">
        <div className="j-tabs">
          {["Trade history", "Calendar"].map((v, i) => (
            <button key={v} aria-pressed={calendar === !!i} onClick={() => setCalendar(!!i)}>
              {v}
            </button>
          ))}
        </div>
        <div className="j-new">
          <label>
            <CalendarDays size={15} />
            <input
              type="date"
              aria-label="New trade date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          {date ? (
            <Link href={"/journal/" + date + "/trades/new"}>
              <Plus size={16} />
              Add trade
            </Link>
          ) : (
            <span>Choose a date</span>
          )}
        </div>
      </div>
      <div hidden={!calendar}>{children}</div>
      <div hidden={calendar} className="trade-history-stack">
        {!!results.length&&<TradePerformance rows={results} />}
        <div className="j-search-panel" role="search" aria-label="Trade history">
          <div className="j-query">
            <label>
              <Search size={16} />
              <input
                type="search"
                placeholder="Search asset or strategy"
                aria-label="Search trades"
                value={filters.search ?? ""}
                onChange={(e) => change("search", e.target.value)}
              />
            </label>
            <button aria-expanded={open} onClick={() => setOpen(!open)}>
              <ListFilter size={16} />
              Filters {active.length || ""}
            </button>
            <select
              aria-label="Sort trades"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(0);
              }}
            >
              <option value="new">Newest first</option>
              <option value="old">Oldest first</option>
              <option value="high">Highest R</option>
              <option value="low">Lowest R</option>
            </select>
            <div className="j-modes">
              {[true, false].map((grid) => (
                <button
                  key={String(grid)}
                  aria-label={grid ? "Trade cards" : "Trade list"}
                  aria-pressed={grid === cards}
                  onClick={() => setCards(grid)}
                >
                  {grid ? <LayoutGrid size={17} /> : <List size={17} />}
                </button>
              ))}
            </div>
          </div>
          {open && (
            <div className="j-filters">
              {(["dateFrom", "dateTo"] as const).map((k) => (
                <label key={k}>
                  {labels[k]}
                  <input type="date" value={filters[k] ?? ""} onChange={(e) => change(k, e.target.value)} />
                </label>
              ))}
              {Object.entries(options).map(([name, items]) => {
                const k = name as Key;
                return (
                  <label key={k}>
                    {labels[k]} {k === "asset" && filters.asset && <InstrumentGlyph symbol={filters.asset} size="xs" />}
                    <select
                      aria-label={labels[k]}
                      value={filters[k] ?? ""}
                      onChange={(e) => change(k, e.target.value)}
                    >
                      <option value="">All</option>
                      {items.map(([value, title]) => (
                        <option key={value} value={value}>
                          {title}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              })}
            </div>
          )}
          {active.length > 0 && (
            <div className="j-chips">
              {active.map((k) => (
                <button key={k} onClick={() => change(k, "")}>
                  {labels[k]} ·{" "}
                  {k in options
                    ? options[k as keyof typeof options].find(([v]) => v === filters[k])?.[1]
                    : filters[k]}{" "}
                  <X size={13} />
                </button>
              ))}
              <button onClick={clear}>Clear all</button>
            </div>
          )}
        </div>
        <h2 id="history-title" tabIndex={-1} aria-live="polite">
          {results.length} {results.length === 1 ? "record" : "records"} ·{" "}
          {filters.dateFrom || filters.dateTo
            ? (filters.dateFrom || "Start") + " – " + (filters.dateTo || "End")
            : "All dates"}
        </h2>
        {!results.length ? (
          <div className="j-empty">
            {rows.length ? (
              <>
                No matching trades. <button onClick={clear}>Clear filters</button>
              </>
            ) : (
              <>
                No trades recorded yet. Choose a date and add your first trade, or{" "}
                <Link href="/settings/data">import a JSON backup</Link>.
              </>
            )}
          </div>
        ) : cards ? (
          <div className="j-catalog">
            {visible.map((t, i) => (
              <Fragment key={t.id}>
                {(sort === "old" || sort === "new") && visible[i - 1]?.dateKey !== t.dateKey && (
                  <h3>
                    <Link href={"/journal/" + t.dateKey}>{formatDateKeyShort(t.dateKey)}</Link>
                  </h3>
                )}
                <HistoryRow t={t} card />
              </Fragment>
            ))}
          </div>
        ) : (
          <table className="j-table" aria-label="Trade history">
            <thead>
              <tr>
                {[
                  "Instrument",
                  "Trade date",
                  "Strategy / accounts",
                  "Entry → exit",
                  "Status",
                  "Actual / plan",
                  "Performance net",
                  "",
                ].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((t) => (
                <HistoryRow key={t.id} t={t} />
              ))}
            </tbody>
          </table>
        )}
        {results.length > size && (
          <div className="j-pager">
            <button disabled={!page} onClick={() => move(page - 1)}>
              Previous
            </button>
            <span aria-live="polite">Page {page + 1} of {Math.ceil(results.length / size)}</span>
            <button disabled={start + size >= results.length} onClick={() => move(page + 1)}>
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
function HistoryRow({ t, card }: { t: Row; card?: boolean }) {
  const base = "/journal/" + t.dateKey;
  const href = base + "/trades/" + t.id;
  const time = tradeTimeDisplay({
    executionMinutes: t.executionMinutes,
    hasActualEntry: t.actualEntry != null,
    hasLegacyResult: t.actualEntry == null && t.actualRR != null,
  });
  const cancelled = t.lifecycle === "CANCELLED_NEVER_TRIGGERED";
  const status = cancelled
    ? "Cancelled"
    : t.lifecycle === "PARTIALLY_CLOSED"
      ? "Partial"
      : t.status === "REVIEWED"
        ? "Reviewed"
        : t.status === "CLOSED"
          ? "Closed"
          : time.executed
            ? "Open"
            : "Idea";
  const accounts = t.accounts.map((a) => a.name).join(" · ");
  const precision = parseSymbol(t.assetSymbol).spec?.decimalPrecision ?? null;
  const price = (n: number | null) => (n == null ? "—" : formatTargetPrice(n, precision));
  if (card)
    return (
      <Link href={href} prefetch={false} className="j-ticket">
        <div className="j-identity">
          <InstrumentGlyph symbol={t.assetSymbol} />
          <div>
            <strong>{t.assetSymbol}</strong>{" "}
            <span data-dir={t.direction}>{t.direction === "LONG" ? "↗ Long" : "↘ Short"}</span>
            <small>
              #{t.tradeNumber} · {formatDateKeyShort(t.dateKey)} · {time.time} {t.sessionName}
            </small>
          </div>
          <div className="j-net">
            <strong data-sign={Math.sign(t.net ?? 0)}>
              {cancelled && t.net == null ? "—" : formatPerformancePnl(t.net)}
            </strong>
            <small>
              {t.actualRR == null ? "Actual R —" : formatRR(t.actualRR)} · Plan{" "}
              {t.expectedRR == null ? "—" : formatRR(t.expectedRR)}
            </small>
          </div>
        </div>
        <div className="j-context">
          <span className="j-state" data-state={status}>
            {status}
          </span>
          {[t.strategyName, t.setup, t.entryModel].filter(Boolean).join(" · ") || "No strategy"}
        </div>
        {t.preview && <ChartPreview src={t.preview} symbol={t.assetSymbol} />}
        <dl>
          {(
            [
              ["Entry", t.actualEntry],
              ["Exit", t.actualExit],
              ["Stop", t.actualStopLoss],
              ["Target 1", t.target],
            ] as const
          ).map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{price(value)}</dd>
            </div>
          ))}
        </dl>
        {!!t.tags.length && (
          <div className="j-tags">
            {t.tags.map((tag, i) => (
              <span key={i}>{tag}</span>
            ))}
          </div>
        )}
        <footer>
          <span>{accounts || "No allocations"}</span>
          {t.psychology && <span>Grade {t.psychology.grade}</span>}
          {t.adherencePercent != null && <span>{t.adherencePercent}% adherence</span>}
          <ArrowUpRight size={16} />
        </footer>
      </Link>
    );
  return (
    <tr>
      <td>
        <div className="j-symbol">
          <InstrumentGlyph symbol={t.assetSymbol} />
          <div>
            <Link prefetch={false} href={href}>
              {t.assetSymbol}
            </Link>
            <small data-dir={t.direction}>
              {t.direction === "LONG" ? (
                <>
                  <ArrowUpRight className="inline" size={13} /> Long
                </>
              ) : (
                <>
                  <ArrowDownRight className="inline" size={13} /> Short
                </>
              )}{" "}
              · #{t.tradeNumber}
            </small>
          </div>
        </div>
      </td>
      <td>
        <Link prefetch={false} href={base}>
          {formatDateKeyShort(t.dateKey)}
        </Link>
        <small>
          {time.executed ? "" : "Idea · "}
          {time.time} {t.sessionName}
        </small>
      </td>
      <td>
        <span title={t.strategyName ?? ""}>{t.strategyName || "No strategy"}</span>
        <small title={accounts}>{accounts || "No allocations"}</small>
      </td>
      <td>
        {price(t.actualEntry)} → {price(t.actualExit)}
        <small>
          SL {price(t.actualStopLoss)} · TP1 {price(t.target)}
        </small>
      </td>
      <td>
        <span className="j-state" data-state={status}>
          {status}
        </span>
        <small>{t.setup ?? t.entryModel}</small>
      </td>
      <td data-sign={Math.sign(t.actualRR ?? 0)}>
        {t.actualRR == null ? "—" : formatRR(t.actualRR)}
        <small>Plan {t.expectedRR == null ? "—" : formatRR(t.expectedRR)}</small>
      </td>
      <td data-sign={Math.sign(t.net ?? 0)}>
        <small className="md:!hidden">Perf. net</small>
        {cancelled && t.net == null ? "—" : formatPerformancePnl(t.net)}
        <small>{t.psychology ? "Grade " + t.psychology.grade : ""}</small>
      </td>
      <td>
        <Link
          prefetch={false}
          aria-label={"Open " + t.assetSymbol + " trade " + t.tradeNumber + " on " + t.dateKey}
          href={href}
        >
          <ArrowUpRight size={17} />
        </Link>
      </td>
    </tr>
  );
}

function ChartPreview({ src, symbol }: { src: string; symbol: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <small>Chart preview unavailable</small>;
  // Preserve private gallery URLs and original aspect ratios.
  // eslint-disable-next-line @next/next/no-img-element
  return <img loading="lazy" decoding="async" src={src} alt={symbol + " chart"} onError={() => setFailed(true)} />;
}
