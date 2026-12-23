"use client";

import { RequirementsEditor } from "./requirements-editor";
import { requirementsSchema } from "@/domain/strategies/requirements";
import { createContext, useContext, useState } from "react";
import { toast } from "sonner";
import { updateScenarioDetails } from "@/actions/strategy-setup-types.actions";
import { PLAN_SECTIONS } from "@/domain/strategies/scenario-playbook";
import type { StrategySetupScenarioDTO } from "@/types/strategies";
import { Button } from "@/components/ui/button";

type Plan = Pick<StrategySetupScenarioDTO, "context" | "executionPlan" | "instruments" | "timeframes">;
export const Library = createContext({ concepts: [] as string[], entryModels: [] as string[] });
const fields = {
  environment: "Market environment",
  htfBias: "Directional bias",
  marketStructure: "Structure",
  liquidity: "Liquidity objective",
  keyLevels: "Areas of interest",
  premiumDiscount: "Price location",
  sessions: "Session guidance",
} as const;
const keys = Object.keys(fields) as (keyof typeof fields)[];
const style = "mt-1 block w-full rounded-md border bg-background p-2 text-sm";
export function PlanSummary({ plan }: { plan: Plan }) {
  const { context: c, executionPlan: p } = plan;
  const rows = [
    ["Instruments", plan.instruments.join(", ")],
    ["Timeframes", plan.timeframes.join(" → ")],
    ...keys.map((k) => [fields[k], c[k]]),
    ...(c.custom ?? []).map((x) => [x.label, x.value]),
    ["Concepts", c.concepts?.join(", ")],
    ["Entry models", c.entryModels?.join(", ")],
    ["Risk ceiling", p.maxRiskPercent != null ? p.maxRiskPercent + "%" : ""],
    ["Minimum reward / risk", p.minRiskReward != null ? p.minRiskReward + "R" : ""],
  ].filter((r) => r[1]);
  return (
    <section className="space-y-3 rounded-xl border bg-muted/20 p-4 text-sm">
      <h4 className="font-semibold">
        Scenario guidance <span className="text-xs font-normal text-muted-foreground">· Review manually</span>
      </h4>
      {rows.length > 0 && (
        <dl className="grid gap-3 sm:grid-cols-2">
          {rows.map(([k, v], i) => (
            <div key={i}>
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className="break-words">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {PLAN_SECTIONS.map(({ key, title }) =>
        p[key]?.length ? (
          <div key={key}>
            <h5 className="font-medium">{title}</h5>
            {p[key]?.map((r) => (
              <p key={r.id} className="break-words">
                {r.mandatory ? "Required" : "Optional"} · {r.text}
              </p>
            ))}
          </div>
        ) : null,
      )}
      {!rows.length && !PLAN_SECTIONS.some(({ key }) => p[key]?.length) && <p>No additional guidance saved.</p>}
    </section>
  );
}

export function ScenarioPlan({ strategyId, scenario: s }: { strategyId: string; scenario: StrategySetupScenarioDTO }) {
  const library = useContext(Library);
  const [busy, setBusy] = useState(false);
  const [groups, setGroups] = useState(s.context.requirements);
  const [plan, setPlan] = useState(s.executionPlan);
  async function save(form: FormData) {
    const value = (k: string) => String(form.get(k) ?? "").trim();
    const tags = (k: string) =>
      Array.from(
        new Set(
          value(k)
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean),
        ),
      );
    if (groups) {
      const parsed = requirementsSchema.safeParse(groups);
      if (!parsed.success) {
        toast.error("Check each group name, choices and minimum.");
        return;
      }
      if (groups.some((g) => g.model && !form.getAll("entryModels").includes(g.model))) {
        toast.error("Select each linked model under Suggested entry models.");
        return;
      }
    }
    const context = {
      ...s.context,
      requirements: groups,
      ...Object.fromEntries(keys.map((k) => [k, value(k)])),
      entryModels: form.getAll("entryModels"),
      concepts: form.getAll("concepts"),
    };
    setBusy(true);
    try {
      const r = await updateScenarioDetails(strategyId, s.id, {
        context,
        instruments: tags("instruments"),
        timeframes: tags("timeframes"),
        executionPlan: {
          ...plan,
          maxRiskPercent: value("risk") ? Number(value("risk")) : null,
          minRiskReward: value("rr") ? Number(value("rr")) : null,
        },
      });
      if (r.success) toast.success("Scenario plan saved");
      else toast.error(r.error);
    } catch {
      toast.error("Could not save. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="rounded-lg border p-3 text-sm">
      <summary className="cursor-pointer font-medium">Scoring rules, market context, entry & exits</summary>
      <form
        className="mt-4 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          void save(new FormData(e.currentTarget));
        }}
      >
        <RequirementsEditor scenario={s} models={library.entryModels} value={groups} onChange={setGroups} />
        <div className="grid gap-3 sm:grid-cols-2">
          {(["instruments", "timeframes"] as const).map((k) => (
            <label key={k} className="capitalize">
              {k}
              <input className={style} name={k} placeholder="Comma separated" defaultValue={s[k].join(", ")} />
            </label>
          ))}
          {keys.map((k) => (
            <label key={k}>
              {fields[k]}
              <input name={k} className={style} defaultValue={s.context[k]} maxLength={2000} />
            </label>
          ))}
        </div>
        {(["concepts", "entryModels"] as const).map((k) => (
          <fieldset key={k}>
            <legend>{k === "concepts" ? "Technical concepts" : "Suggested entry models"}</legend>
            <div className="mt-2 flex flex-wrap gap-3">
              {Array.from(new Set([...library[k], ...(s.context[k] ?? [])])).map((n) => (
                <label key={n}>
                  <input type="checkbox" name={k} value={n} defaultChecked={s.context[k]?.includes(n)} /> {n}
                  {!library[k].includes(n) && " (unavailable)"}
                </label>
              ))}
              {!library[k].length && <span className="text-muted-foreground">Add items in Strategy Builder.</span>}
            </div>
          </fieldset>
        ))}
        <label className="block">
          Scenario risk ceiling (%) · leave empty to inherit the strategy limit
          <input
            className={style}
            name="risk"
            type="number"
            min="0.001"
            max="100"
            step="any"
            defaultValue={s.executionPlan.maxRiskPercent ?? ""}
          />
          <span className="text-xs text-muted-foreground">The lower of the strategy and scenario limits applies.</span>
        </label>
        <label className="block">
          Minimum reward / risk (R)
          <input
            className={style}
            type="number"
            min="0"
            max="100"
            step="any"
            name="rr"
            defaultValue={s.executionPlan.minRiskReward ?? ""}
          />
        </label>
        <p className="text-xs text-muted-foreground">
          These instructions are reviewed manually. Add scored checks below the plan.
        </p>
        {PLAN_SECTIONS.map(({ key, title }) => {
          const rules = plan[key] ?? [];
          const replace = (next: typeof rules) => setPlan({ ...plan, [key]: next });
          return (
            <fieldset key={key} className="space-y-2">
              <legend className="font-medium">{title}</legend>
              {rules.map((r, i) => (
                <div key={r.id} className="flex flex-wrap items-center gap-2">
                  <input
                    aria-label={title + " " + (i + 1)}
                    className={style + " min-w-36 flex-1"}
                    required
                    maxLength={500}
                    value={r.text}
                    onChange={(e) => replace(rules.map((x) => (x === r ? { ...x, text: e.target.value } : x)))}
                  />
                  <label>
                    <input
                      type="checkbox"
                      checked={r.mandatory}
                      onChange={() => replace(rules.map((x) => (x === r ? { ...x, mandatory: !x.mandatory } : x)))}
                    />{" "}
                    Required
                  </label>
                  <button type="button" onClick={() => replace(rules.filter((x) => x !== r))}>
                    Remove
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="text-xs text-primary"
                disabled={rules.length >= 25}
                onClick={() => replace([...rules, { id: crypto.randomUUID(), text: "", mandatory: true }])}
              >
                + Add instruction
              </button>
            </fieldset>
          );
        })}
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Save scenario plan"}
        </Button>
      </form>
    </details>
  );
}
