import { afterAll, expect, it } from "vitest";
import { prisma } from "@/server/db";
import { createTestUser, deleteTestUsers } from "@/server/testing/cleanup";
import { getRailSummary } from "./desk-brief.service";

const users: string[] = [];
afterAll(() => deleteTestUsers(...users));

it("keeps rail reads private, filters inactive records and never initializes a trading day", async () => {
  const owner = await createTestUser("rail-owner");
  const other = await createTestUser("rail-other");
  users.push(owner.id, other.id);
  const date = "2026-06-01";
  const empty = await getRailSummary(owner.id, date);
  expect(empty.accounts).toEqual([]);
  expect(empty.reviewedR).toBeNull();
  expect(await prisma.tradingDay.count({ where: { userId: owner.id } })).toBe(0);
  await prisma.tradingAccount.createMany({
    data: [
      { userId: owner.id, name: "Live", kind: "PERSONAL_BROKERAGE" },
      { userId: owner.id, name: "Ledger", kind: "PERFORMANCE" },
      { userId: owner.id, name: "Closed", kind: "PERSONAL_BROKERAGE", status: "CLOSED" },
      { userId: other.id, name: "Private", kind: "PERSONAL_BROKERAGE" },
    ],
  });
  const strategy = await prisma.strategy.create({
    data: { userId: other.id, name: "Private", status: "LIVE", applicableAssets: [] },
  });
  const chosen = await prisma.strategy.create({
    data: { userId: owner.id, name: "Planned", applicableAssets: [] },
  });
  const day = await prisma.tradingDay.create({ data: { userId: owner.id, date: new Date(date) } });
  await prisma.dailyAssetAnalysis.create({
    data: { userId: owner.id, tradingDayId: day.id, assetSymbol: "GBPUSD", activeStrategyId: chosen.id },
  });
  expect(await getRailSummary(owner.id, date)).toMatchObject({ planAsset: "GBPUSD", strategy: { id: chosen.id } });
  const result = await getRailSummary(owner.id, date, strategy.id);
  expect(result.accounts.map((a) => a.name)).toEqual(["Live"]);
  expect(result.strategy).toBeNull();
  expect(result.tests).toEqual([]);
  expect((await getRailSummary(other.id, date)).strategy?.id).toBe(strategy.id);
});
