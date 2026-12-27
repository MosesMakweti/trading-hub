"use client";
import { useEffect, useState } from "react";
import { ReleaseClock } from "./release-clock";
import Link from "next/link";
import { Reorder } from "motion/react";
import { RefreshCw, ArrowUpRight } from "lucide-react";
import type { DeskBrief } from "@/app/api/desk-brief/route";
import { DraggableCard } from "@/components/shared/draggable-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { MarketSessionsTimeline } from "@/components/brand/market-sessions";
import { navGroups } from "./workspaces";
import { Accounts, Framework, Trades, Intelligence, Notices, contextual } from "./rail-content";
import { defaults, registry, type Side, type Feed, type CardId, type Layout } from "./rail-preferences";

const context: Record<string, [string, string, string]> = {
  dashboard: ["Check your limits and session plan before the next entry.", "/today", "Open Today"],
  today: ["Review the rules for the setup you intend to trade.", "/strategy-lab", "Check strategies"],
  journal: ["Compare chart evidence across your recorded trades.", "/trades-album", "Browse evidence"],
  analytics: ["Inspect the individual executions behind your results.", "/journal", "Review trades"],
  "strategy-lab": ["Test the setup against historical conditions.", "/backtesting", "Open Backtesting"],
  backtesting: [
    "Simulation only. Limits and notes in this brief refer to your live trading day.",
    "/strategy-lab",
    "Review rules",
  ],
  "trades-album": ["Open the journal for execution details and trade reviews.", "/journal", "Trade history"],
  edge: ["Check whether your findings hold across trading sessions.", "/analytics", "Compare results"],
  accounts: ["Review the impact of your allocations on performance.", "/analytics", "Open Analytics"],
  "prop-firms": ["Review account allocations before the next session.", "/accounts", "View accounts"],
  discipline: ["Review the routine that guides your preparation.", "/settings/routine", "Routine settings"],
  goals: ["Check your progress against completed milestones.", "/achievements", "Achievements"],
  achievements: ["Review the objectives behind your milestones.", "/goals", "Goals"],
  mindset: ["Return to your readiness checks when you finish.", "/today", "Open Today"],
  settings: ["Manage your trading routine and preparation checklist.", "/settings/routine", "Routine settings"],
};
export function useBrief(path: string, enabled: boolean) {
  const selected = path.match(/^\/strategy-lab\/([^/]+)\/?$/)?.[1];
  const strategy = selected === "patterns" ? undefined : selected;
  const [snapshot, setData] = useState<{ path: string; brief: DeskBrief } | null>(null);
  const data = snapshot?.path === path ? snapshot.brief : null;
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    let reading = false;
    let lastRead = 0;
    async function read() {
      if (reading) return;
      reading = true;
      lastRead = Date.now();
      try {
        const res = await fetch(
          "/api/desk-brief" + (strategy ? "?strategy=" + encodeURIComponent(strategy) : ""),
          { signal: controller.signal, cache: "no-store" },
        );
        if (!res.ok) throw Error();
        const brief: DeskBrief = await res.json();
        if (!controller.signal.aborted) {
          setData({ path, brief });
          setFailed(false);
        }
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        reading = false;
      }
    }
    void read();
    const refresh = () => {
      if (!document.hidden && Date.now() - lastRead >= 5000) void read();
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    const timer = setInterval(refresh, 60000);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
      controller.abort();
    };
  }, [version, enabled, path, strategy]);
  return {
    data,
    failed,
    selected: !!strategy,
    refresh: () => {
      setData(null);
      setFailed(false);
      setVersion((v) => v + 1);
    },
  };
}
export function InformationRail({
  path,
  side,
  layout,
  change,
  brief,
  feed,
  choose,
}: {
  path: string;
  side: Side;
  layout: Layout;
  change: (patch: Partial<Layout>) => void;
  brief: ReturnType<typeof useBrief>;
  feed: Feed;
  choose: (feed: Feed) => void;
}) {
  const [message, announce] = useState("");
  const { data, failed, selected, refresh } = brief;
  const root = path.split("/")[1];
  const title =
    navGroups.flatMap((group) => group.items).find((i) => i.href === "/" + root)?.label ??
    (root === "settings" ? "Preferences" : "Workspace");
  const [hint, href, action] = context[root] ?? context.dashboard;
  const slot = contextual(root, side);
  const label = (id: CardId) =>
    id === "context" || id === "workspace" ? (slot?.[0] ?? title) : registry[id].title;
  function body(id: CardId) {
    if (id === "intelligence")
      return (
        <>
          <Intelligence feed={feed} choose={choose} />
          <ReleaseClock release={layout.release} save={(release) => change({ release })} />
        </>
      );
    if (id === "workspace" || id === "context") {
      if (slot)
        return failed ? (
          <p>Brief unavailable. Refresh to retry.</p>
        ) : data ? (
          <>
            {slot[1](data)}
            {side === "right" && root !== "dashboard" && root !== "strategy-lab" && (
              <Link href={href}>
                {action}
                <ArrowUpRight size={14} />
              </Link>
            )}
          </>
        ) : (
          <Skeleton className="h-9" />
        );
      return side === "left" ? (
        <p>{hint}</p>
      ) : (
        <Link href={href}>
          {action}
          <ArrowUpRight size={14} />
        </Link>
      );
    }
    if (id === "markets") return <MarketSessionsTimeline clock className="brief-market" />;
    if (failed) return <p>Brief unavailable. Refresh to retry.</p>;
    if (!data) return <Skeleton className="h-9" />;
    if (id === "accounts") return <Accounts data={data} />;
    if (id === "notices") return <Notices data={data} />;
    if (id === "framework") return <Framework data={data} selected={selected} />;
    if (id === "recent") return <Trades data={data} />;
    if (id === "limits")
      return (
        <>
          <dl>
            <div>
              <dt>Risk budget</dt>
              <dd>{data.risk === null ? "Not set" : data.risk + "%"}</dd>
            </div>
            <div>
              <dt>Max trades</dt>
              <dd>{data.trades ?? "Not set"}</dd>
            </div>
          </dl>
          <Link href="/today">
            {data.archived ? "Day archived" : "Check live usage"} <ArrowUpRight size={14} />
          </Link>
        </>
      );
    if (id === "news")
      return (
        <>
          <p className="brief-caption">Today notes · {data.reviewed ? "Reviewed" : "Not reviewed"}</p>
          <p>{data.news || "No news notes saved."}</p>
          {data.macro && (
            <details>
              <summary>Fundamental outlook</summary>
              <p>{data.macro}</p>
            </details>
          )}
        </>
      );
    const count = Number(data.prepared) + Number(data.planned);
    return (
      <>
        <p>Readiness · {data.prepared ? "Confirmed" : "Pending"}</p>
        <p>Plan · {data.planned ? "Confirmed" : "Pending"}</p>
        <Progress label="Confirmed preparation steps" value={count} max={2} className="mt-2" />
        {!!data.sessions.length && <p>{data.sessions.join(" · ")}</p>}
      </>
    );
  }
  function reorder(order: CardId[]) {
    change({ order });
    announce(order.map(label).join(", "));
  }
  return (
    <div className="brief-inner" data-compact={layout.compact}>
      <div className="brief-tools">
        <span role="status">{failed ? "Unavailable" : (data?.date ?? "Loading…")}</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => change({ order: defaults(side).order, minimized: [], compact: false })}
        >
          Reset layout
        </Button>
        <Button variant="ghost" size="icon" aria-label="Refresh brief" onClick={refresh}>
          <RefreshCw />
        </Button>
      </div>
      <span aria-live="polite" className="sr-only">
        {message}
      </span>
      <Reorder.Group
        layoutScroll
        axis="y"
        values={layout.order}
        onReorder={reorder}
        className="brief-stack"
        aria-label={side + " information cards"}
      >
        {layout.order.map((id, i) => {
          const minimized = layout.minimized.includes(id);
          return (
            <DraggableCard
              key={id}
              value={id}
              title={label(id)}
              minimized={minimized}
              first={i === 0}
              last={i === layout.order.length - 1}
              onToggle={
                id === "limits"
                  ? undefined
                  : () =>
                      change({
                        minimized: minimized
                          ? layout.minimized.filter((k) => k !== id)
                          : [...layout.minimized, id],
                      })
              }
              onMove={(step) => {
                const n = i + step;
                if (n < 0 || n >= layout.order.length) return;
                const order = [...layout.order];
                order.splice(i, 1);
                order.splice(n, 0, id);
                reorder(order);
              }}
            >
              {body(id)}
            </DraggableCard>
          );
        })}
      </Reorder.Group>
    </div>
  );
}
