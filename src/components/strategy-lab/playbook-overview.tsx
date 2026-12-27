"use client";

import { InstrumentLabel } from "@/components/brand/instrument-glyph";
import { ArrowRight, Boxes, ClipboardCheck, Clock, Crosshair, FlaskConical, ListOrdered, SlidersHorizontal } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { HeroStat, HeroStatGrid, ModuleHero } from "@/components/brand/module-hero";
import { RiskRewardDiagram } from "@/components/brand/diagrams";
import type { StrategyPerformanceSummary } from "@/domain/performance/strategy-performance";

const r = (n: number | null) => (n == null ? "—" : `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toFixed(2)}R`);

/**
 * Strategy playbook header: the strategy as a visual system. The hero carries
 * its REAL live performance (getStrategyPerformance — executed trades only);
 * the risk/reward panel is drawn at the strategy's own benchmark average R
 * (Trade Management → expected avg RR) or, if none is set, its realised
 * average R — and says which. The map below walks the playbook in reading
 * order and opens each section.
 */
export function PlaybookHero({
  name,
  description,
  status,
  assets,
  performance,
  benchmarkAvgRr,
  backAction,
}: {
  name: string;
  description: string;
  status: React.ReactNode;
  assets: string[];
  performance: StrategyPerformanceSummary;
  benchmarkAvgRr: number | null;
  backAction: React.ReactNode;
}) {
  const p = performance;
  const rr = benchmarkAvgRr ?? (p.averageRR != null && p.averageRR > 0 ? p.averageRR : null);
  return (
    <ModuleHero
      scene="research"
      eyebrow="Strategy playbook"
      icon={FlaskConical}
      title={name || "Untitled strategy"}
      description={description || (assets.length ? `Traded on ${assets.join(", ")}` : "Document the structure, entries, risk and rules of this strategy.")}
      size="md"
      actions={
        <>
          {backAction}
          {status}
          {assets.slice(0, 6).map((a) => (
            <span key={a} className="rounded-md border border-white/20 bg-white/10 px-2 py-0.5 font-mono text-[11px] text-white/85">
              <InstrumentLabel symbol={a} />
            </span>
          ))}
        </>
      }
      aside={
        rr != null ? (
          <div className="dark surface-midnight w-[20rem] rounded-xl p-3">
            <div className="px-1 pb-1 text-xs text-muted-foreground">
              {benchmarkAvgRr != null ? "Benchmark risk : reward" : "Realised average risk : reward"}
            </div>
            <RiskRewardDiagram rr={rr} />
          </div>
        ) : undefined
      }
    >
      <HeroStatGrid>
        <HeroStat label="Realised" value={r(p.totalRR)} size="lg" tone={p.totalRR > 0 ? "highlight" : p.totalRR < 0 ? "loss" : "default"} caption={`${p.totalTrades} trades`} />
        <HeroStat label="Win rate" value={p.winRate == null ? "—" : `${p.winRate.toFixed(0)}%`} caption={`${p.winningTrades}W · ${p.losingTrades}L`} />
        <HeroStat label="Expectancy" value={r(p.expectancy)} tone={p.expectancy == null ? "muted" : p.expectancy >= 0 ? "profit" : "loss"} />
        <HeroStat label="Profit factor" value={p.profitFactor == null ? "—" : p.profitFactor.toFixed(2)} tone="muted" />
      </HeroStatGrid>
    </ModuleHero>
  );
}

export interface PlaybookStage {
  tab: string;
  label: string;
  icon: LucideIcon;
  count: number;
  detail?: string;
}

export const PLAYBOOK_ICONS = { Boxes, Clock, ListOrdered, Crosshair, ClipboardCheck, SlidersHorizontal };

/** The playbook in reading order — each stage opens its section. */
export function PlaybookMap({ stages, active, onOpen }: { stages: PlaybookStage[]; active: string; onOpen: (tab: string) => void }) {
  return (
    <nav aria-label="Playbook map" className="glass surface-grid overflow-x-auto rounded-xl p-3">
      <ol className="flex min-w-max items-stretch gap-1.5">
        {stages.map((s, i) => (
          <li key={s.tab} className="flex items-stretch gap-1.5">
            <button
              type="button"
              onClick={() => onOpen(s.tab)}
              aria-current={active === s.tab ? "true" : undefined}
              className={cn(
                "lift flex h-full w-40 flex-col gap-1 rounded-lg border bg-card px-3 py-2.5 text-left transition-colors",
                active === s.tab ? "border-primary ring-1 ring-primary/40" : "border-border hover:border-primary/40",
              )}
            >
              <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                <span className="tabular-nums text-primary">{String(i + 1).padStart(2, "0")}</span>
                {s.label}
              </span>
              <span className="flex items-center gap-2">
                <s.icon className={cn("size-4", s.count > 0 ? "text-primary" : "text-muted-foreground/60")} aria-hidden />
                <span className="text-lg font-semibold tabular-nums">{s.count}</span>
                {s.count === 0 && <span className="text-[11px] text-muted-foreground">to define</span>}
              </span>
              {s.detail && <span className="truncate text-xs text-muted-foreground">{s.detail}</span>}
            </button>
            {i < stages.length - 1 && <ArrowRight className="size-3.5 shrink-0 self-center text-muted-foreground/50" aria-hidden />}
          </li>
        ))}
      </ol>
    </nav>
  );
}
