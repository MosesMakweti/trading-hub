"use client";
import { useState } from "react";
import { evaluateRequirements, modes, type Requirement } from "@/domain/strategies/requirements";
import type { StrategySetupScenarioDTO } from "@/types/strategies";
import { RequirementList } from "@/components/requirement-list";

export function RequirementsEditor({
  scenario,
  models,
  value,
  onChange,
}: {
  scenario: StrategySetupScenarioDTO;
  models: string[];
  value?: Requirement[];
  onChange: (groups?: Requirement[]) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [model, setModel] = useState("");
  const [side, setSide] = useState(scenario.direction === "BEARISH" ? "SHORT" : "LONG");
  const rows = scenario.conditions
    .filter((c) => c.enabled !== false)
    .map((c) => ({ ...c, mandatory: c.effectiveMandatory, weight: c.effectiveWeight }));
  const policy = { requirements: value ?? [], entryModels: models, entryModel: model };
  const result = evaluateRequirements(rows, policy, selected, side);
  const style = "block rounded-md border bg-background p-2 w-full";
  function patch(i: number, changes: Partial<Requirement>) {
    onChange(value?.map((g, j) => (i === j ? { ...g, ...changes } : g)));
    setSelected([]);
  }
  return (
    <section className="space-y-3 rounded-xl border p-3">
      <label className="flex items-center gap-2 font-medium">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked ? [] : undefined)} />
        Score by requirement
      </label>
      {!value ? (
        <p>Uses individual checklist weights. Enable to group alternatives and exclude optional evidence from scoring.</p>
      ) : (
        <>
          <p className="text-xs text-muted-foreground">
            Groups replace individual weights and mandatory flags. Ungrouped mandatory items remain required. Optional evidence
            earns no points. Execution only affects adherence and validity.
          </p>
          {value.map((g, i) => {
            const first = rows.find((c) => g.members.includes(c.checklistItemId));
            return (
              <fieldset key={i} className="space-y-3 rounded-lg border p-3">
                <legend>Requirement {i + 1}</legend>
                <label>
                  Name
                  <input
                    className={style}
                    required
                    maxLength={120}
                    value={g.label}
                    placeholder="Point of interest"
                    onChange={(e) => patch(i, { label: e.target.value })}
                  />
                </label>
                <div className="grid gap-2 sm:grid-cols-2">
                  <label>
                    Selection rule
                    <select
                      className={style}
                      value={g.mode}
                      onChange={(e) => patch(i, { mode: e.target.value as Requirement["mode"] })}
                    >
                      {Object.entries(modes).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </label>
                  {g.mode === "MIN" && (
                    <label>
                      Minimum
                      <input
                        className={style}
                        type="number"
                        min={1}
                        max={g.members.length}
                        value={g.minimum}
                        onChange={(e) => patch(i, { minimum: Number(e.target.value) })}
                      />
                    </label>
                  )}
                  {first?.kind !== "EXECUTION" && g.mode !== "OPTIONAL" && g.mode !== "NONE" && (
                    <label>
                      Group weight
                      <input
                        className={style}
                        type="number"
                        min={0}
                        max={100}
                        value={g.weight}
                        onChange={(e) => patch(i, { weight: Number(e.target.value) })}
                      />
                    </label>
                  )}
                  <label>
                    Applies to
                    <select className={style} value={g.model} onChange={(e) => patch(i, { model: e.target.value })}>
                      <option value="">All entry models</option>
                      {models.map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                  </label>
                </div>
                {rows.map((c) => {
                  const id = c.checklistItemId;
                  const checked = g.members.includes(id);
                  return (
                    <label className="flex items-center gap-2" key={id}>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={
                          !checked && ((!!first && first.kind !== c.kind) || value.some((other) => other.members.includes(id)))
                        }
                        onChange={() => patch(i, { members: checked ? g.members.filter((x) => x !== id) : [...g.members, id] })}
                      />
                      {c.name} · {c.kind === "EXECUTION" ? "Execution" : "Confluence"}
                    </label>
                  );
                })}
                {g.members.some((id) => !rows.some((c) => c.checklistItemId === id)) && (
                  <button
                    type="button"
                    onClick={() => patch(i, { members: g.members.filter((id) => rows.some((c) => c.checklistItemId === id)) })}
                  >
                    Remove unavailable conditions
                  </button>
                )}
                <button type="button" className="text-destructive" onClick={() => onChange(value.filter((_, j) => j !== i))}>
                  Remove group
                </button>
              </fieldset>
            );
          })}
          <button
            type="button"
            className="rounded border px-3 py-2"
            onClick={() => onChange([...value, { label: "", mode: "ANY", weight: 10, minimum: 1, members: [], model: "" }])}
          >
            + Add requirement
          </button>
          <details>
            <summary className="cursor-pointer">
              Test setup · {result.score ?? "—"}
              {result.score !== null ? "%" : ""} · {result.valid ? "Valid" : "Incomplete"}
            </summary>
            {scenario.direction === "NEUTRAL" && (
              <select
                aria-label="Preview direction"
                className={style}
                value={side}
                onChange={(e) => {
                  setSide(e.target.value);
                  setSelected([]);
                }}
              >
                <option>LONG</option>
                <option>SHORT</option>
              </select>
            )}
            <RequirementList
              rows={rows}
              policy={policy}
              direction={side}
              selected={selected}
              onChange={setSelected}
              onModel={(m) => {
                setModel(m);
                setSelected([]);
              }}
            />
          </details>
        </>
      )}
    </section>
  );
}
