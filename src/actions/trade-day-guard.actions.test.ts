import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/server/guards", () => ({ requireUser: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { requireUser } from "@/server/guards";
import { prisma } from "@/server/db";
import { createTestUser, deleteTestUsers } from "@/server/testing/cleanup";
import { runLive } from "@/server/workspace/scope";
import { quickIdeaSchema } from "@/lib/validation/today-v3";
import { getOrCreateTradingDay } from "@/server/services/trading-day.service";
import { getOrCreateDayRoutine, setRoutineReady } from "@/server/services/today-routine.service";
import { savePlan } from "@/server/services/trade-plan.service";
import { createQuickIdea } from "@/server/services/today-trade.service";
import { recordEntryAction } from "@/actions/today-v3.actions";
import { setReviewIntentAction } from "@/actions/trade-review-v3.actions";
import { tradeDayGuard } from "@/actions/day-guard";

/**
 * Phase 2 — record-scoped actions take the trading date from the stored
 * trade, never from the browser. A request whose `dateKey` disagrees with
 * the trade's own day is rejected before any guard (archive, readiness,
 * limits) or write runs, so a stale tab or a hand-crafted call can't
 * evaluate the trade against the wrong day.
 */

const userIds: string[] = [];
afterAll(() => deleteTestUsers(...userIds));
beforeEach(() => vi.mocked(requireUser).mockReset());
const signIn = (id: string) => vi.mocked(requireUser).mockResolvedValue({ id } as Awaited<ReturnType<typeof requireUser>>);

const TRADE_DAY = "2026-10-06";
const OTHER_DAY = "2026-10-07";

async function readyUserWithPlannedIdea(label: string) {
  const user = await createTestUser(label);
  userIds.push(user.id);
  const section = await prisma.routineSection.create({ data: { userId: user.id, title: "Prep", sortOrder: 0 } });
  await prisma.routineItem.create({
    data: { userId: user.id, sectionId: section.id, label: "Optional", type: "CHECKBOX", isMandatory: false, sortOrder: 0 },
  });
  const tradeId = await runLive(async () => {
    const day = await getOrCreateTradingDay(user.id, TRADE_DAY);
    await getOrCreateDayRoutine(user.id, day);
    await setRoutineReady(user.id, TRADE_DAY, true);
    const { tradeId } = await createQuickIdea(
      user.id,
      TRADE_DAY,
      quickIdeaSchema.parse({ assetSymbol: "XAUUSD", direction: "LONG", nowMinutes: 615 }),
    );
    await savePlan(user.id, tradeId, {
      direction: "LONG",
      timeframe: "15m",
      entry: 1900,
      stopLoss: 1890,
      targets: [{ targetOrder: 1, label: "TP1", targetPrice: 1910, plannedClosePercent: 100 }],
    });
    return tradeId;
  });
  return { userId: user.id, tradeId };
}

const entry = { actualEntry: 1900, entryMinutes: 600 };

describe("tradeDayGuard", () => {
  it("accepts the trade's own day, rejects any other day and unknown or foreign trades", async () => {
    const { userId, tradeId } = await readyUserWithPlannedIdea("p2-guard-unit");
    const stranger = await createTestUser("p2-guard-stranger");
    userIds.push(stranger.id);

    await runLive(async () => {
      expect(await tradeDayGuard(userId, tradeId, TRADE_DAY)).toBeNull();
      expect(await tradeDayGuard(userId, tradeId, OTHER_DAY)).toMatchObject({ success: false, error: expect.stringMatching(/different trading day/) });
      expect(await tradeDayGuard(stranger.id, tradeId, TRADE_DAY)).toEqual({ success: false, error: "Trade not found." });
      expect(await tradeDayGuard(userId, "missing-trade", TRADE_DAY)).toEqual({ success: false, error: "Trade not found." });
    });
  });
});

describe("recordEntryAction (recordFirstEntry)", () => {
  it("rejects a mismatched date without writing the entry", async () => {
    const { userId, tradeId } = await readyUserWithPlannedIdea("p2-entry-mismatch");
    signIn(userId);

    const result = await recordEntryAction(OTHER_DAY, tradeId, entry);
    expect(result).toMatchObject({ success: false, error: expect.stringMatching(/different trading day/) });

    const trade = await prisma.trade.findUniqueOrThrow({ where: { id: tradeId }, select: { actualEntry: true } });
    expect(trade.actualEntry).toBeNull();
    // The guard ran before the day guard, so no TradingDay was created for the wrong date.
    expect(await prisma.tradingDay.count({ where: { userId, date: new Date(`${OTHER_DAY}T00:00:00Z`) } })).toBe(0);
  });

  it("still records the entry when the date matches the trade's day", async () => {
    const { userId, tradeId } = await readyUserWithPlannedIdea("p2-entry-match");
    signIn(userId);

    expect(await recordEntryAction(TRADE_DAY, tradeId, entry)).toEqual({ success: true });

    const trade = await prisma.trade.findUniqueOrThrow({ where: { id: tradeId }, select: { actualEntry: true } });
    expect(Number(trade.actualEntry)).toBe(1900);
  });
});

describe("review actions", () => {
  it("reject a mismatched date and accept the trade's own day", async () => {
    const { userId, tradeId } = await readyUserWithPlannedIdea("p2-review");
    signIn(userId);

    expect(await setReviewIntentAction(OTHER_DAY, tradeId, { tradeIntent: "PLANNED" })).toMatchObject({ success: false });
    expect((await prisma.trade.findUniqueOrThrow({ where: { id: tradeId }, select: { tradeIntent: true } })).tradeIntent).toBeNull();

    expect(await setReviewIntentAction(TRADE_DAY, tradeId, { tradeIntent: "PLANNED" })).toEqual({ success: true });
    expect((await prisma.trade.findUniqueOrThrow({ where: { id: tradeId }, select: { tradeIntent: true } })).tradeIntent).toBe("PLANNED");
  });
});
