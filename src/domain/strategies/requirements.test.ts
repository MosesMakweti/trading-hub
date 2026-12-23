import { describe, it, expect } from "vitest";
import { evaluateRequirements, requirementsSchema, type Requirement } from "./requirements";
import { evaluateStrategyDecision } from "./strategy-evaluation";
import { buildSetupValidationSnapshot } from "../trades/setup-validation";
import { toReplayResolvedConditions } from "../replay/replay-validation";
import { readScenarioContext } from "./scenario-playbook";
import type { ResolvedSetupCondition } from "./setup-type-scoring";

const rows: ResolvedSetupCondition[] = ["bias", "a", "b", "limit", "market", "optional"].map((id, i) => ({
  id,
  checklistItemId: id,
  name: i === 2 ? "a" : id,
  weight: i === 0 ? 40 : 30,
  mandatory: i !== 5,
  directionApplicability: "BOTH",
  color: "GRAY",
  sortOrder: i,
  kind: i === 3 || i === 4 ? "EXECUTION" : "CONFLUENCE",
}));
const groups: Requirement[] = [
  { label: "Zone", mode: "ANY", minimum: 1, members: ["a", "b"], model: "", weight: 60 },
  { label: "Entry", mode: "ONE", minimum: 1, members: ["limit", "market"], model: "", weight: 0 },
];
const context = readScenarioContext({ requirements: groups });
const scenario = { name: "Long", id: "s", direction: "BULLISH" as const, conditions: rows, context, description: null };
const setupType = { name: "T", id: "t", description: null, scenarios: [scenario] };
const valid = ["bias", "a", "limit"];
const result = (ids: string[], requirements = groups) => evaluateRequirements(rows, { requirements }, ids, "LONG");
describe("Scenario requirements", () => {
  it.each([
    [valid, 100, true],
    [["bias", "b", "market"], 100, true],
    [["bias", "a", "limit", "market"], 100, false],
    [["bias", "market"], 40, false],
    [["bias", "a", "b", "market"], 100, true],
  ] as [string[], number, boolean][])("agrees across workflows for %j", (ids, score, passed) => {
    const live = buildSetupValidationSnapshot({
      setupType,
      scenario,
      conditions: rows,
      selectedChecklistItemIds: ids,
      context,
      strategyName: "S",
      strategyVersion: 1,
      overrideNote: null,
      overrideReason: null,
    });
    const replay = buildSetupValidationSnapshot({
      setupType,
      scenario,
      conditions: toReplayResolvedConditions(scenario),
      selectedChecklistItemIds: ids,
      context,
      strategyName: "S",
      strategyVersion: 1,
      overrideNote: null,
      overrideReason: null,
    });
    const sim = evaluateStrategyDecision({
      snapshot: {
        name: "S",
        description: null,
        applicableAssets: [],
        status: "TESTING",
        arsenalConcepts: [],
        frameworkSteps: [],
        timeframes: [],
        entryModels: [],
        tradeManagement: null,
        setupTypes: [setupType],
      },
      setupTypeName: "T",
      checkedNames: ids,
      direction: "LONG",
      context: { localMinuteOfDay: null, timezoneLabel: "", tradesTodayBefore: 0, riskPercent: null, dayRiskPercentBefore: 0 },
    });
    const frozen = JSON.parse(JSON.stringify(live.snapshot.rules));
    const today = evaluateRequirements(frozen.rows, frozen, frozen.selected, "LONG");
    for (const v of [live.snapshot, replay.snapshot]) {
      expect(v.score).toBe(score);
      expect(v.mandatoryGateMet).toBe(passed);
      expect(v.missingMandatoryConditionNames).toEqual(sim.missingMandatory);
    }
    expect(sim.score).toBe(score);
    expect(sim.followedRules).toBe(passed);
    expect(today.valid).toBe(passed);
    expect(today.score).toBe(score);
    if (passed) expect(today.tradeQualityPercent).toBe(100);
  });
  it("counts distinct IDs and scores groups once", () => {
    const min: Requirement = { ...groups[0], mode: "MIN", minimum: 2 };
    for (const mode of ["MIN", "ALL"] as const) {
      const rules = [{ ...min, mode }, groups[1]];
      expect(result([...valid, "a"], rules).score).toBe(40);
      expect(result([...valid, "b"], rules).score).toBe(100);
    }
    expect(result(valid).executionPercent).toBe(100);
    expect(result([...valid, "market"]).executionPercent).toBe(0);
  });
  it("omits unrelated model and direction, requires a linked model", () => {
    const requirements = [groups[0], { ...groups[1], model: "Direct" }];
    const plan = { entryModels: ["Direct", "Wait"], requirements };
    expect(evaluateRequirements(rows, plan, valid, "LONG").valid).toBe(false);
    expect(evaluateRequirements(rows, { ...plan, entryModel: "Wait" }, ["bias", "a"], "LONG").executionPercent).toBeNull();
    expect(evaluateRequirements(rows, { ...plan, entryModel: "Direct" }, ["bias", "a"], "LONG").valid).toBe(false);
    expect(
      evaluateRequirements(
        rows.map((c) => ({ ...c, directionApplicability: c.kind === "EXECUTION" ? "BEARISH" : "BOTH" })),
        { requirements: groups },
        valid,
        "LONG",
      ).executionPercent,
    ).toBeNull();
  });
  it("supports exclusions, prevents empty optional validation and rejects overlapping groups", () => {
    expect(result(valid, [groups[0], { ...groups[0], members: ["limit", "market"], mode: "NONE" }]).valid).toBe(false);
    expect(evaluateRequirements(rows.slice(-1), { requirements: [] }, [], "LONG").valid).toBe(false);
    expect(requirementsSchema.safeParse([...groups, groups[0]]).success).toBe(false);
  });
});
