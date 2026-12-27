"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Crosshair, Library, Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { StaggerList, StaggerItem } from "@/components/shared/motion";
import { StrategyStatusBadge } from "@/components/strategy-lab/strategy-status-badge";
import { filterPatterns } from "@/domain/strategies/patterns";
import type { PatternDTO } from "@/types/strategies";
import { CollectionHeading } from "@/components/shared/collection-heading";

function PatternCard({ pattern }: { pattern: PatternDTO }) {
  const preview = pattern.conditionsPreview || pattern.descriptionPreview;
  return (
    <div className="glass panel space-y-2">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="bg-brand-gradient inline-flex size-7 shrink-0 items-center justify-center rounded-full text-white shadow-glow">
            <Crosshair className="size-4" />
          </span>
          <span className="truncate font-semibold">{pattern.name}</span>
        </div>
        <StrategyStatusBadge status={pattern.strategyStatus} />
      </div>

      {preview && <p className="text-sm text-muted-foreground">{preview}</p>}

      <Link
        href={`/strategy-lab/${pattern.strategyId}`}
        className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
      >
        <Library className="size-3" />
        {pattern.strategyName}
      </Link>
    </div>
  );
}

export function PatternLibraryView({ patterns }: { patterns: PatternDTO[] }) {
  const [query, setQuery] = useState("");
  const [strategy, setStrategy] = useState("");
  const filtered = useMemo(
    () => filterPatterns(patterns, query).filter((p) => !strategy || p.strategyId === strategy),
    [patterns, query, strategy],
  );

  const strategies = new Map(patterns.map((p) => [p.strategyId, p.strategyName]));

  return (
    <div className="space-y-6">
      <CollectionHeading
        href="/strategy-lab"
        parent="Strategy Lab"
        title="Pattern Library"
        shown={filtered.length}
        total={patterns.length}
      >
        Compare entry conditions across your strategies.
      </CollectionHeading>

      {patterns.length === 0 ? (
        <EmptyState
          action={
            <Button nativeButton={false} render={<Link href="/strategy-lab" />}>
              Open Strategy Lab
            </Button>
          }
          icon={Crosshair}
          title="No patterns yet"
          description="Add entry models to your strategies (Strategy → Entry Models) and they'll be catalogued here as a searchable library of setups."
        />
      ) : (
        <>
          <div className="glass rounded-2xl p-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search patterns, strategies, conditions…"
                className="pl-9"
                aria-label="Search patterns"
              />
            </div>
            <select
              aria-label="Filter by strategy"
              className="min-w-0 rounded-xl border border-border bg-background px-3 py-2 text-sm sm:max-w-xs"
              value={strategy}
              onChange={(e) => setStrategy(e.target.value)}
            >
              <option value="">All strategies</option>
              {Array.from(strategies, ([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No matching patterns.{" "}
              <button
                className="underline"
                onClick={() => {
                  setStrategy("");
                  setQuery("");
                }}
              >
                Clear filters
              </button>
            </p>
          ) : (
            <StaggerList className="panel-grid grid-cols-1 sm:grid-cols-2">
              {filtered.map((pattern) => (
                <StaggerItem key={pattern.id}>
                  <PatternCard pattern={pattern} />
                </StaggerItem>
              ))}
            </StaggerList>
          )}
        </>
      )}
    </div>
  );
}
