"use client";
import { useState } from "react";
import { Columns2 } from "lucide-react";
import { describeRequirements } from "@/domain/strategies/requirements";
import type { StrategySetupTypeDTO } from "@/types/strategies";
export function SetupComparison({ types }: { types: StrategySetupTypeDTO[] }) {
  const choices = types.flatMap((t) => t.scenarios.map((s) => ({ s, label: t.name + " / " + s.name })));
  const [ids, setIds] = useState<string[]>([]);
  if (choices.length < 2) return null;
  return (
    <details className="lab-sheet mb-4">
      <summary className="cursor-pointer text-sm font-medium">
        <Columns2 size={16} className="inline mr-2" />
        Compare setup scenarios
      </summary>
      <div className="lab-pair mt-4">
        {[0, 1].map((i) => {
          const { s } = choices.find((c) => c.s.id === ids[i]) ?? choices[i];
          const rows = s.conditions
            .filter((c) => c.enabled !== false)
            .map((c) => ({ ...c, weight: c.effectiveWeight, mandatory: c.effectiveMandatory }));
          const rules = s.context.requirements
            ? describeRequirements(s.context.requirements, rows)
            : rows.map((c) => c.name + " · " + (c.mandatory ? "Required" : "Optional"));
          return (
            <div key={i} className="min-w-0 text-sm">
              <select
                className="w-full rounded-lg border bg-background p-2"
                aria-label={"Scenario " + (i + 1)}
                value={s.id}
                onChange={(e) => {
                  const next = [...ids];
                  next[i] = e.target.value;
                  setIds(next);
                }}
              >
                {choices.map((c) => (
                  <option key={c.s.id} value={c.s.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              {Object.entries({
                Direction: [s.direction],
                Timeframes: s.timeframes,
                "Entry models": s.context.entryModels,
                Requirements: rules,
                Invalidation: s.executionPlan.invalidation?.map((r) => r.text),
                "Scenario risk cap": s.executionPlan.maxRiskPercent ? [s.executionPlan.maxRiskPercent + "%"] : [],
              }).map(([label, values]) => (
                <div key={label}>
                  <div className="lab-kicker mt-4 mb-1">{label}</div>
                  {values?.length ? values.map((v, j) => <p key={j}>{v}</p>) : "—"}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </details>
  );
}
