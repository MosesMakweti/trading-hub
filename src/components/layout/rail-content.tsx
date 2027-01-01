"use client";
import { Pulse } from "@/components/prop-firms/pulse";
import { usePathname } from "next/navigation";
import { InstrumentLabel } from "@/components/brand/instrument-glyph";
import { limitReached } from "./rail-preferences";
import Link from "next/link";
import { useState } from "react";
import { useTheme } from "next-themes";
import { ArrowUpRight, CheckCircle2, Circle } from "lucide-react";
import type { DeskBrief } from "@/app/api/desk-brief/route";
import { minutesToTimeString } from "@/lib/date";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { Feed, Side } from "./rail-preferences";

const feeds = {
  events: { title: "Economic calendar", href: "https://www.tradingview.com/economic-calendar/" },
  timeline: { title: "Financial news", href: "https://www.tradingview.com/news/" },
};
export function Intelligence({ feed, choose }: { feed: Feed; choose: (feed: Feed) => void }) {
  const [enabled, setEnabled] = useState(false);
  const { resolvedTheme } = useTheme();
  const source = feeds[feed];
  const config = {
    width: "100%",
    height: "100%",
    colorTheme: resolvedTheme === "light" ? "light" : "dark",
    locale: "en",
    isTransparent: false,
    ...(feed === "timeline" ? { feedMode: "all_symbols", displayMode: "compact" } : {}),
  };
  return (
    <div className="space-y-2 rail-feed">
      <SegmentedControl<Feed>
        label="Market intelligence"
        options={[
          { value: "events", label: "Calendar" },
          { value: "timeline", label: "News" },
        ]}
        value={feed}
        onValueChange={choose}
      />
      {enabled ? (
        <iframe
          key={feed + config.colorTheme}
          className="w-full rounded-lg border-0"
          height={360}
          loading="lazy"
          referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          title={source.title}
          src={`https://www.tradingview-widget.com/embed-widget/${feed}/?locale=en#${encodeURIComponent(JSON.stringify(config))}`}
        />
      ) : (
        <p>
          {feed === "events" ? "Scheduled economic releases" : "Latest market headlines"} from TradingView. Loading
          connects to the provider.
        </p>
      )}
      <Button variant="outline" size="sm" onClick={() => setEnabled(!enabled)}>
        {enabled ? "Disconnect" : "Load TradingView"}
      </Button>
      <a className="block" href={source.href} target="_blank" rel="noopener noreferrer">
        {source.title} on TradingView <ArrowUpRight size={14} />
      </a>
    </div>
  );
}
export function Accounts({ data }: { data: DeskBrief }) {
  const [all, setAll] = useState(false);
  return (
    <>
      {!data.accounts.length && <Link href="/accounts">No active accounts · Manage</Link>}
      {data.accounts.slice(0, all ? undefined : 3).map((a) => (
        <Link className="brief-row" key={a.id} href={a.href}>
          <strong>{a.name}</strong>
          <small>{a.type}</small>
        </Link>
      ))}
      {data.accounts.length > 3 && (
        <Button variant="outline" size="sm" aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `All ${data.accounts.length} accounts`}
        </Button>
      )}
    </>
  );
}
export function Framework({ data, selected }: { data: DeskBrief; selected: boolean }) {
  const s = data.strategy;
  if (!s)
    return (
      <Link href="/strategy-lab">{selected ? "Strategy unavailable" : "No live strategy"} · Strategy Lab</Link>
    );
  return (
    <>
      <p className="brief-caption">
        {selected ? "Selected strategy" : data.planAsset ? `Today · ${data.planAsset}` : "First live strategy"} · v
        {s.version}
      </p>
      <Link href={`/strategy-lab/${s.id}`}>
        {s.name}
        <ArrowUpRight size={14} />
      </Link>
      {s.frameworkSteps.length ? (
        <ol className="mt-2 list-decimal space-y-1 pl-4">
          {s.frameworkSteps.map((step, i) => (
            <li key={i}>{step.title}</li>
          ))}
        </ol>
      ) : (
        <p>No framework steps saved.</p>
      )}
    </>
  );
}
export function Trades({ data }: { data: DeskBrief }) {
  return data.recent.length ? (
    <>
      {data.recent.map((t) => (
        <Link key={t.id} href={t.href} className="brief-row">
          <span>
            <strong><InstrumentLabel symbol={t.assetSymbol} /></strong> {t.direction.toLowerCase()}
            <small className="block">
              {t.tradeDate} · {minutesToTimeString(t.executionMinutes)}
            </small>
          </span>
          <small>{t.status.toLowerCase()}</small>
        </Link>
      ))}
    </>
  ) : (
    <Link href="/journal">No live trades yet · Journal</Link>
  );
}
function pending(d: DeskBrief) {
  return d.archived
    ? []
    : [
        !d.planned && "Confirm trading plan",
        !d.prepared && "Confirm preparation",
        !d.reviewed && d.news && "Check news notes",
      ].filter(Boolean);
}
export function Notices({ data: d }: { data: DeskBrief }) {
  const path=usePathname()
  return (
    <>
      {!path.startsWith("/prop-firms")&&<Pulse rail/>}
      {limitReached(d) && (
        <Link className="brief-row rail-alert" href="/today">
          <span data-priority="critical">Critical</span>Daily trade limit reached
        </Link>
      )}
      {d.pending && (
        <Link className="brief-row rail-alert" href={d.pending.href}>
          <span data-priority="info">Info</span>
          {d.pendingCount} awaiting review · <InstrumentLabel symbol={d.pending.assetSymbol} /> →
        </Link>
      )}
      {pending(d).map((label) => (
        <Link key={String(label)} className="brief-row rail-alert" href="/today">
          <span data-priority="important">Important</span>
          {label}
          <ArrowUpRight size={14} />
        </Link>
      ))}
      {!limitReached(d) && !d.pending && !pending(d).length && <p>No pending day or review reminders.</p>}
    </>
  );
}
function Reviews({ data: d }: { data: DeskBrief }) {
  const total = d.reviewedCount + d.pendingCount;
  return total ? (
    <>
      <p>
        {d.reviewedCount} of {total} closed trades reviewed
      </p>
      <Progress className="mt-2" label="Closed trades reviewed" value={d.reviewedCount} max={total} />
    </>
  ) : (
    <p>No closed trades yet.</p>
  );
}
function Activity({ data: d }: { data: DeskBrief }) {
  return (
    <dl>
      <div>
        <dt>Logged today</dt>
        <dd>{d.activity}</dd>
      </div>
      <div>
        <dt>Open trades</dt>
        <dd>{d.open}</dd>
      </div>
    </dl>
  );
}
function Results({ data: d }: { data: DeskBrief }) {
  return (
    <>
      <p className="brief-caption">Average R · reviewed trades with R</p>
      <strong className="text-xl tabular-nums text-foreground">
        {d.reviewedR === null ? "—" : d.reviewedR.toFixed(2) + "R"}
      </strong>
      <p>{d.reviewedCount} reviewed in total</p>
    </>
  );
}
const modules: Record<string, Record<Side, [string, (d: DeskBrief) => React.ReactNode]>> = {
  dashboard: {
    left: ["Performance", (d) => <Results data={d} />],
    right: [
      "Account activity",
      (d) => (
        <>
          <Activity data={d} />
          <Link href="/accounts">{d.accounts.length} active accounts →</Link>
        </>
      ),
    ],
  },
  today: {
    left: [
      "Preparation checks",
      (d) => (
        <>
          {[
            ["Plan", d.planned],
            ["Preparation", d.prepared],
            ["News reviewed", d.reviewed],
          ].map(([name, done]) => (
            <p key={String(name)} className="flex items-center gap-2 py-1">
              {done ? <CheckCircle2 size={14} aria-label="Complete" /> : <Circle size={14} aria-label="Pending" />}
              {name}
            </p>
          ))}
        </>
      ),
    ],
    right: [
      "Pending actions",
      (d) =>
        d.archived ? (
          <p>Day archived</p>
        ) : (
          <>
            <Notices data={d} />
          </>
        ),
    ],
  },
  journal: {
    left: [
      "Review queue",
      (d) =>
        d.pending ? (
          <Link href={d.pending.href}>
            {d.pendingCount} pending · Review <InstrumentLabel symbol={d.pending.assetSymbol} /> →
          </Link>
        ) : (
          <p>No closed trades awaiting review.</p>
        ),
    ],
    right: ["Journal progress", (d) => <Reviews data={d} />],
  },
  analytics: {
    left: ["Reviewed performance", (d) => <Results data={d} />],
    right: ["Review coverage", (d) => <Reviews data={d} />],
  },
  "strategy-lab": {
    left: [
      "Strategy scope",
      (d) =>
        d.strategy ? (
          <>
            <p>
              {d.strategy.name} · {d.strategy.status}
            </p>
            <p>{d.strategy.frameworkSteps.length} framework steps</p>
          </>
        ) : (
          <p>No strategy in focus.</p>
        ),
    ],
    right: [
      "Testing progress",
      (d) => (
        <>
          {d.tests.length ? (
            <>
              <p>{d.strategy?.name} · non-archived runs</p>
              {Object.entries(
                d.tests.reduce<Record<string, number>>((a, t) => {
                  a[t.status] = (a[t.status] ?? 0) + t.count;
                  return a;
                }, {}),
              ).map(([key, n]) => (
                <p className="brief-row capitalize" key={key}>
                  {key.toLowerCase()}
                  <strong>{n}</strong>
                </p>
              ))}
            </>
          ) : (
            <p>No linked tests in scope.</p>
          )}
          <Link href="/backtesting">Open Backtesting →</Link>
        </>
      ),
    ],
  },
};
export function contextual(root: string, side: Side) {
  return modules[root]?.[side];
}
