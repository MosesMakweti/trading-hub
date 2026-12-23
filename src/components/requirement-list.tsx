"use client";
import { evaluateRequirements, modes, type Policy, type RuleRow } from "@/domain/strategies/requirements";

export function RequirementList({
  rows,
  policy,
  selected,
  direction,
  onChange,
  onModel,
  executionOnly,
  disabled,
}: {
  rows: RuleRow[];
  policy: Policy;
  selected: string[];
  direction: string;
  onChange: (ids: string[]) => void;
  onModel?: (model: string) => void;
  executionOnly?: boolean;
  disabled?: boolean;
}) {
  const result = evaluateRequirements(rows, policy, selected, direction);
  return (
    <div className="space-y-3 text-sm">
      {onModel && result.models.length > 0 && (
        <label>
          Entry model
          <select
            className="block w-full rounded border bg-background p-2"
            value={policy.entryModel ?? ""}
            onChange={(e) => onModel(e.target.value)}
          >
            <option value="">Choose a model</option>
            {result.models.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
      )}
      {result.errors.map((error, i) => (
        <p key={i} className="text-warning">
          {error}
        </p>
      ))}
      {result.groups
        .filter((g) => !executionOnly || g.execution)
        .map((g) => (
          <fieldset disabled={disabled} key={g.members[0]} className="rounded-lg border p-3">
            <legend className="px-1 font-medium">
              {g.label} {g.required && (g.met ? "✓" : "· Pending")}
            </legend>
            <p className="mb-2 text-xs text-muted-foreground">
              {g.mode === "MIN"
                ? "At least " + g.minimum
                : g.mode === "NONE"
                  ? "Any checked item invalidates this setup"
                  : modes[g.mode]}{" "}
              · {g.count} selected{" "}
              {g.execution ? "· Execution" : g.points ? "· " + (g.met ? g.points : 0) + "/" + g.points + " pts" : ""}
            </p>
            {g.items.map((c) => (
              <label key={c.checklistItemId} className="flex items-center gap-2 py-1">
                <input
                  type={g.mode === "ONE" ? "radio" : "checkbox"}
                  checked={selected.includes(c.checklistItemId)}
                  onChange={() => {
                    const id = c.checklistItemId;
                    onChange(
                      g.mode === "ONE"
                        ? [...selected.filter((x) => !g.members.includes(x)), id]
                        : selected.includes(id)
                          ? selected.filter((x) => x !== id)
                          : [...selected, id],
                    );
                  }}
                />
                {c.name}
              </label>
            ))}
            {g.mode === "ONE" && g.count > 0 && (
              <button
                type="button"
                className="text-xs underline"
                onClick={() => onChange(selected.filter((id) => !g.members.includes(id)))}
              >
                Clear choice
              </button>
            )}
          </fieldset>
        ))}
    </div>
  );
}
