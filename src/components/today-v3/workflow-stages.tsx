"use client";

import { Check, Lock } from "lucide-react";

import { cn } from "@/lib/utils";
import type { PhaseKey, PhaseRailItem } from "@/domain/today/day-phase";

const LABEL: Record<PhaseKey, string> = { prepare: "Prepare", plan: "Plan", trade: "Trade", close: "Close" };

/**
 * The day's four stages as a progress track in the Today hero: done stages
 * are filled, the open stage glows lime, locked stages show why. Each stage
 * is a button (same behaviour as the PhaseRail below it — no new flow).
 */
export function WorkflowStages({ rail, active, onSelect }: { rail: PhaseRailItem[]; active: PhaseKey; onSelect: (k: PhaseKey) => void }) {
  const done = rail.filter((r) => r.done).length;
  return (
    <div className="max-w-xl">
      <div className="mb-2 flex items-baseline justify-between text-[11px] tracking-[0.12em] text-white/65 uppercase">
        <span>Day progress</span>
        <span className="tracking-normal tabular-nums normal-case">
          {done} of {rail.length} stages
        </span>
      </div>
      <ol className="grid grid-cols-4 gap-1.5">
        {rail.map((item, i) => {
          const isActive = item.key === active;
          return (
            <li key={item.key}>
              <button
                type="button"
                onClick={() => onSelect(item.key)}
                aria-current={isActive ? "step" : undefined}
                className="group w-full text-left focus-visible:outline-none"
              >
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-colors",
                    item.done ? "bg-white" : isActive ? "bg-brand-lime" : "bg-white/20 group-hover:bg-white/35",
                  )}
                />
                <span className={cn("mt-1.5 flex items-center gap-1 text-xs font-medium", isActive ? "text-white" : "text-white/65 group-hover:text-white/90", "group-focus-visible:underline")}>
                  <span className="text-[10px] text-white/45 tabular-nums">{i + 1}</span>
                  {LABEL[item.key]}
                  {item.done && <Check className="size-3 text-white" aria-label="done" />}
                  {item.locked && <Lock className="size-3 text-white/55" aria-label="locked" />}
                  {item.attention && !item.done && <span className="size-1.5 rounded-full bg-brand-lime" aria-label="needs attention" />}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
