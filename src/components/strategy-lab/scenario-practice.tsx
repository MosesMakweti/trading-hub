"use client";
import { useState } from "react";
import type { StrategySetupScenarioDTO } from "@/types/strategies";
import { evaluateRequirements } from "@/domain/strategies/requirements";
import { RequirementList } from "@/components/requirement-list";

export function ScenarioPractice({ scenario, direction }: { scenario: StrategySetupScenarioDTO; direction: "LONG" | "SHORT" }) {
  const [selected, check] = useState<string[]>([]);
  const [model, choose] = useState("");
  const rows = scenario.conditions
    .filter((c) => c.enabled !== false)
    .map((c) => ({ ...c, weight: c.effectiveWeight, mandatory: c.effectiveMandatory }));
  const { requirements, entryModels } = scenario.context;
  if (!requirements || !rows.length) return null;
  const policy = { requirements, entryModels, entryModel: model };
  const result = evaluateRequirements(rows, policy, selected, direction);
  return (
    <details className="rounded-xl bg-background/60 p-4">
      <summary className="cursor-pointer font-medium">
        Test this setup · {result.valid ? "Valid" : "Incomplete"} {result.score !== null && " · " + result.score + "%"}
      </summary>
      <div className="mt-4 space-y-3">
        <p className="text-muted-foreground text-xs">Practice only. These checks stay out of your journal.</p>
        <RequirementList
          policy={policy}
          rows={rows}
          direction={direction}
          selected={selected}
          onChange={check}
          onModel={(m) => {
            choose(m);
            check([]);
          }}
        />
        <button
          type="button"
          className="lab-link"
          onClick={() => {
            choose("");
            check([]);
          }}
        >
          Reset checks
        </button>
      </div>
    </details>
  );
}
