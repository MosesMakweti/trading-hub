import { afterAll, describe, expect, it } from "vitest";

import { prisma } from "@/server/db";
import * as strategies from "@/server/services/strategies.service";
import * as timeframes from "@/server/services/timeframes.service";
import { makeTestUser } from "@/server/testing/strategy-fixture";
import { timeframeRoleSchema } from "@/lib/validation/timeframes";
import { roleRank, timeframeRoleLabel } from "@/domain/strategies/timeframe-role";

/** Redesign Phase 3 — timeframe analysis categories. */

const userIds: string[] = [];
afterAll(() => prisma.user.deleteMany({ where: { id: { in: userIds } } }));

async function strategyWithTimeframes(label: string) {
  const u = await makeTestUser(`tf-role-${label}`);
  userIds.push(u.id);
  const s = await strategies.createStrategy(u.id, { name: "Top-down", description: undefined });
  const daily = await timeframes.createTimeframe(u.id, s.id, "Daily");
  const h1 = await timeframes.createTimeframe(u.id, s.id, "H1");
  const m5 = await timeframes.createTimeframe(u.id, s.id, "M5");
  await timeframes.createCheckpoint(u.id, daily.id, "Trend direction");
  return { userId: u.id, strategyId: s.id, daily, h1, m5 };
}

describe("timeframe categories", () => {
  it("existing timeframes start uncategorised and keep working", async () => {
    const { userId, strategyId } = await strategyWithTimeframes("legacy");
    const list = await timeframes.listTimeframes(userId, strategyId);
    expect(list.map((t) => [t.name, t.role])).toEqual([["Daily", null], ["H1", null], ["M5", null]]);
  });

  it("sets HTF / MTF / LTF / custom, is owner-scoped, and survives duplicate", async () => {
    const { userId, strategyId, daily, h1, m5 } = await strategyWithTimeframes("set");
    await timeframes.setTimeframeRole(userId, daily.id, "HTF", null);
    await timeframes.setTimeframeRole(userId, h1.id, "MTF", null);
    await timeframes.setTimeframeRole(userId, m5.id, "CUSTOM", "Entry");

    const stranger = await makeTestUser("tf-role-stranger");
    userIds.push(stranger.id);
    await expect(timeframes.setTimeframeRole(stranger.id, daily.id, "LTF", null)).rejects.toThrow("Timeframe not found.");

    const copy = await strategies.duplicateStrategy(userId, strategyId);
    const copied = await timeframes.listTimeframes(userId, copy.id);
    expect(copied.map((t) => [t.name, t.role, t.roleLabel, t.checkpoints.length])).toEqual([
      ["Daily", "HTF", null, 1],
      ["H1", "MTF", null, 0],
      ["M5", "CUSTOM", "Entry", 0],
    ]);
  });
});

describe("timeframeRoleSchema / helpers", () => {
  it("keeps a label only for CUSTOM and allows clearing", () => {
    expect(timeframeRoleSchema.parse({ role: "HTF", roleLabel: "ignored" })).toEqual({ role: "HTF", roleLabel: null });
    expect(timeframeRoleSchema.parse({ role: "CUSTOM", roleLabel: "  Bias " })).toEqual({ role: "CUSTOM", roleLabel: "Bias" });
    expect(timeframeRoleSchema.parse({ role: null })).toEqual({ role: null, roleLabel: null });
    expect(timeframeRoleSchema.safeParse({ role: "WEEKLY" }).success).toBe(false);
  });

  it("labels and orders top-down", () => {
    expect(timeframeRoleLabel("CUSTOM", "")).toBe("Custom");
    expect(timeframeRoleLabel("LTF", null)).toBe("LTF");
    expect(timeframeRoleLabel(null, null)).toBeNull();
    expect(["LTF", null, "HTF", "CUSTOM", "MTF"].sort((a, b) => roleRank(a) - roleRank(b))).toEqual(["HTF", "MTF", "LTF", "CUSTOM", null]);
  });
});
