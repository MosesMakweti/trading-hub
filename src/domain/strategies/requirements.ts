import { z } from "zod";

export const modes = {
  ONE: "Exactly one",
  ANY: "At least one",
  ALL: "All required",
  MIN: "Minimum count",
  OPTIONAL: "Optional evidence",
  NONE: "Disqualifier",
};
export const requirementSchema = z
  .object({
    label: z.string().trim().min(1).max(120),
    mode: z.enum(["ONE", "ANY", "ALL", "MIN", "OPTIONAL", "NONE"]),
    minimum: z.number().int().min(1).max(200),
    weight: z.number().min(0).max(100),
    members: z.array(z.string().min(1)).min(1).max(200),
    model: z.string().trim().max(120),
  })
  .refine((g) => g.mode !== "MIN" || g.minimum <= g.members.length, "Minimum exceeds available choices");
export const requirementsSchema = z
  .array(requirementSchema)
  .max(200)
  .refine((groups) => {
    const ids = groups.flatMap((g) => g.members);
    return new Set(ids).size === ids.length;
  }, "Each condition can belong to only one requirement");
export type Requirement = z.infer<typeof requirementSchema>;
export type RuleRow = {
  checklistItemId: string;
  name: string;
  kind?: "EXECUTION" | "CONFLUENCE";
  mandatory: boolean;
  weight: number | null;
  directionApplicability: string;
};
export type Policy = { requirements: Requirement[]; entryModels?: string[]; entryModel?: string | null };
export type FrozenRules = Policy & { rows: RuleRow[]; selected: string[] };
export function evaluateRequirements<T extends RuleRow>(rows: T[], policy: Policy, selected: string[], direction: string) {
  const ids = new Set(selected);
  const eligible = rows.filter(
    (c) => c.directionApplicability === "BOTH" || c.directionApplicability === (direction === "LONG" ? "BULLISH" : "BEARISH"),
  );
  const grouped = new Set(policy.requirements.flatMap((g) => g.members));
  const singles: Requirement[] = eligible
    .filter((c) => !grouped.has(c.checklistItemId))
    .map((c) => ({
      label: c.name,
      mode: c.mandatory ? "ALL" : "OPTIONAL",
      minimum: 1,
      weight: c.weight ?? 0,
      members: [c.checklistItemId],
      model: "",
    }));
  const models = policy.requirements.some((g) => g.model) ? (policy.entryModels ?? []) : [];
  const needsModel = policy.requirements.some((g) => g.model) && !models.includes(policy.entryModel ?? "");
  const errors: string[] = needsModel ? ["Choose an entry model"] : [];
  const groups = [...policy.requirements, ...singles].flatMap((g) => {
    if (g.model && (needsModel || policy.entryModel !== g.model)) return [];
    const items = eligible.filter((c) => g.members.includes(c.checklistItemId));
    const members = rows.filter((c) => g.members.includes(c.checklistItemId));
    if (members.length !== g.members.length || new Set(members.map((c) => c.kind)).size > 1) {
      errors.push("Review conditions for " + g.label);
      return [];
    }
    if (!items.length) return [];
    const count = items.filter((c) => ids.has(c.checklistItemId)).length;
    const execution = items[0].kind === "EXECUTION";
    const required = g.mode !== "OPTIONAL";
    const met =
      g.mode === "ALL"
        ? count === items.length
        : g.mode === "ONE"
          ? count === 1
          : g.mode === "MIN"
            ? count >= g.minimum
            : g.mode === "NONE"
              ? count === 0
              : count > 0;
    const points = execution || !required || g.mode === "NONE" ? 0 : g.weight;
    return [{ ...g, items, count, execution, required, met, points }];
  });
  const required = groups.filter((g) => g.required);
  const missing = [...errors, ...required.filter((g) => !g.met).map((g) => g.label)];
  if (!required.length && !groups.some((g) => g.met) && !errors.length) missing.push("No evidence selected");
  const total = required.reduce((n, g) => n + g.points, 0);
  const earned = required.reduce((n, g) => n + (g.met ? g.points : 0), 0);
  const percent = (list: typeof groups) =>
    list.length ? Math.round((100 * list.filter((g) => g.met).length) / list.length) : null;
  return {
    groups,
    models,
    missing,
    errors,
    valid: !missing.length,
    total,
    earned,
    score: total ? Math.round((100 * earned) / total) : null,
    confluencePercent: percent(required.filter((g) => !g.execution)),
    executionPercent: percent(required.filter((g) => g.execution)),
    tradeQualityPercent: percent(required),
    active: groups.flatMap((g) => g.items),
    requiredCount: required.length + errors.length,
  };
}

// The playbook and version history show every model before a trader chooses one.
export function describeRequirements(requirements: Requirement[], rows: RuleRow[], kind?: RuleRow["kind"]) {
  const included = new Set(requirements.flatMap((g) => g.members));
  const descriptions = requirements.flatMap((g) => {
    const members = rows.filter((c) => g.members.includes(c.checklistItemId));
    if (!members.length || (kind && members[0].kind !== kind)) return [];
    const label = g.mode === "MIN" ? "At least " + g.minimum : modes[g.mode];
    const points = members[0].kind === "EXECUTION" || ["NONE", "OPTIONAL"].includes(g.mode) ? "" : " · " + g.weight + " pts";
    return [[g.model, g.label, label].filter(Boolean).join(" · ") + points + " — " + members.map((c) => c.name).join(", ")];
  });
  return [
    ...descriptions,
    ...rows
      .filter((c) => !included.has(c.checklistItemId) && (!kind || kind === c.kind))
      .map(
        (c) =>
          c.name +
          " · " +
          (c.mandatory ? "Required" + (c.kind === "EXECUTION" ? "" : " · " + (c.weight ?? 0) + " pts") : "Optional"),
      ),
  ];
}
