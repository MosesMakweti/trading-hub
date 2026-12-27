"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Images } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { StaggerList, StaggerItem } from "@/components/shared/motion";
import { TradeGalleryCard } from "@/components/journal/trade-gallery-card";
import { TradeFilterBar } from "@/components/journal/trade-filter-bar";
import { EMPTY_TRADE_FILTERS, filterTrades, type TradeFilters } from "@/domain/trades/filter";
import type { TradeWorkspaceDTO } from "@/types/trades";
import { CollectionHeading } from "@/components/shared/collection-heading";

/** The Trade Gallery: every trade as a card, newest first, with live filters (P8/P9). */
export function TradeGallery({ trades }: { trades: TradeWorkspaceDTO[] }) {
  const [filters, setFilters] = useState<TradeFilters>(EMPTY_TRADE_FILTERS);

  const assets = useMemo(() => [...new Set(trades.map((t) => t.assetSymbol))].sort(), [trades]);
  const strategies = useMemo(
    () => [...new Set(trades.map((t) => t.strategyName).filter((s): s is string => Boolean(s)))].sort(),
    [trades],
  );
  const filtered = useMemo(() => filterTrades(trades, filters), [trades, filters]);

  return (
    <div className="space-y-6">
      <CollectionHeading
        href="/journal?view=calendar"
        parent="Journal calendar"
        title="Trade Gallery"
        shown={filtered.length}
        total={trades.length}
      >
        Inspect executions and chart evidence, newest first.
      </CollectionHeading>

      {trades.length === 0 ? (
        <EmptyState
          action={
            <Button nativeButton={false} render={<Link href="/today" />}>
              Open Today
            </Button>
          }
          icon={Images}
          title="No trades yet"
          description="Log trades from the journal or the Today workspace and they'll be catalogued here."
        />
      ) : (
        <>
          <div className="glass rounded-2xl p-3">
            <TradeFilterBar
              filters={filters}
              onChange={(patch) => setFilters((f) => ({ ...f, ...patch }))}
              onClear={() => setFilters(EMPTY_TRADE_FILTERS)}
              assets={assets}
              strategies={strategies}
            />
          </div>

          {filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No trades match these filters.{" "}
              <button className="underline" onClick={() => setFilters(EMPTY_TRADE_FILTERS)}>
                Clear filters
              </button>
            </p>
          ) : (
            <StaggerList className="panel-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((trade) => (
                <StaggerItem key={trade.id}>
                  <TradeGalleryCard trade={trade} />
                </StaggerItem>
              ))}
            </StaggerList>
          )}
        </>
      )}
    </div>
  );
}
