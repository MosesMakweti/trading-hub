"use client";
import { useState } from "react";
import Link from "next/link";
import { Library, Search, ArrowDownWideNarrow } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ConceptLibrary } from "./concept-library";
import { StaggerList, StaggerItem } from "@/components/shared/motion";
import { CreateStrategyDialog } from "./create-strategy-dialog";
import { StrategyCard } from "./strategy-card";
import { LabSnapshot, Research, type LabStrategy } from "./lab-insights";
import { STRATEGY_STATUS_META, STRATEGY_STATUS_ORDER } from "./strategy-status-badge";
import "./studio.css";

export function StrategyLabView({ strategies }: { strategies: LabStrategy[] }) {
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState("ALL"),
    [order, setOrder] = useState("Recent");
  const list = strategies.filter(
    (s) =>
      (filter === "ALL" || s.status === filter) &&
      [s.name, s.description, ...s.applicableAssets, ...s.models, ...s.frames]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (order === "Name") list.sort((a, b) => a.name.localeCompare(b.name));
  if (order === "Most traded") list.sort((a, b) => b.stats.totalTrades - a.stats.totalTrades);
  const [first, ...others] = list;
  return (
    <div className="lab-studio lab-index">
      <header className="lab-heading">
        <div>
          <span className="lab-eyebrow">Research / Portfolio</span>
          <h1>
            Strategy Lab <sup>{strategies.length}</sup>
          </h1>
          <p>
            {strategies.length ? (
              <>
                {strategies.filter((s) => s.status === "LIVE").length} live ·{" "}
                {strategies.filter((s) => s.status === "TESTING" || s.status === "DRAFT").length} in development ·{" "}
                {strategies.filter((s) => s.status === "ARCHIVED").length} archived
              </>
            ) : (
              "Define your methodology, document setups and track results."
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link className="lab-link" href="/strategy-lab/patterns">
            <Library size={16} />
            Pattern library
          </Link>
          <CreateStrategyDialog />
        </div>
      </header>
      {strategies.length > 0 && (
        <div className="lab-tools">
          <div className="flex flex-wrap gap-1">
            {["ALL", ...STRATEGY_STATUS_ORDER].map((f) => (
              <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f === "ALL" ? "All" : STRATEGY_STATUS_META[f as LabStrategy["status"]].label}{" "}
                <small>{f === "ALL" ? strategies.length : strategies.filter((s) => s.status === f).length}</small>
              </button>
            ))}
          </div>
          <div className="flex flex-1 gap-2 items-center min-w-0">
            <label className="relative flex-1">
              <Search size={15} className="absolute top-2.5 left-3 text-muted-foreground" />
              <Input
                aria-label="Search strategies"
                placeholder="Search strategies, markets…"
                className="pl-9"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <label className="lab-sort">
              <ArrowDownWideNarrow size={15} />
              <select aria-label="Sort strategies" value={order} onChange={(e) => setOrder(e.target.value)}>
                <option>Recent</option>
                <option>Name</option>
                <option>Most traded</option>
              </select>
            </label>
          </div>
        </div>
      )}
      {first ? (
        <>
          <div className="lab-sort-title" role="status">
            {order === "Recent" ? "Recently updated" : order === "Name" ? "By name" : "Most traded"} · {list.length}{" "}
            {list.length === 1 ? "strategy" : "strategies"}
          </div>
          <div className="lab-grid">
            <StrategyCard key={first.id} strategy={first} featured />
            <aside className="lab-insights">
              <LabSnapshot strategy={first} />
              <Research items={strategies} />
            </aside>
            <div className="min-w-0">
              {others.length > 0 && (
                <>
                  <h2 className="lab-kicker my-5">More strategies · {others.length}</h2>
                  <StaggerList className="lab-collection">
                    {others.map((s) => (
                      <StaggerItem key={s.id}>
                        <StrategyCard strategy={s} />
                      </StaggerItem>
                    ))}
                  </StaggerList>
                </>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="dark lab-feature lab-sheet lab-start">
          <h2 className="text-2xl">{strategies.length ? "No matching strategies" : "Build your first playbook"}</h2>
          {strategies.length ? (
            <button
              className="lab-link"
              onClick={() => {
                setFilter("ALL");
                setQuery("");
              }}
            >
              Clear filters
            </button>
          ) : (
            <>
              <p>Choose New Strategy to begin. You can build the plan in stages.</p>
              <ol>
                {[
                  ["Context", "Markets, sessions and timeframes"],
                  ["Trade logic", "Setups, confirmation and invalidation"],
                  ["Risk", "Stops, targets and management"],
                  ["Research", "Trade results and version history"],
                ].map(([title, line], i) => (
                  <li key={title}>
                    <small>0{i + 1}</small>
                    <strong>{title}</strong>
                    {line}
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      )}
      <details className="lab-sheet mx-auto mt-6 max-w-[1540px]">
        <summary className="cursor-pointer text-sm font-medium">Concept library · Illustrated reference</summary>
        <div className="mt-5">
          <ConceptLibrary />
        </div>
      </details>
    </div>
  );
}
