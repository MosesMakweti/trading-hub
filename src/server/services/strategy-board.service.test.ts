import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("@/server/guards", () => ({ requireUser: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { requireUser } from "@/server/guards";
import { prisma } from "@/server/db";
import { createTestUser, deleteTestUsers } from "@/server/testing/cleanup";
import { runInBacktestRun, createBacktestRun } from "@/server/services/backtest-run.service";
import { createBacktestRunSchema } from "@/lib/validation/backtesting";
import { runLive } from "@/server/workspace/scope";
import * as strategies from "@/server/services/strategies.service";
import * as timeframes from "@/server/services/timeframes.service";
import { createOrGetDailyAssetAnalysis, updateDailyAssetAnalysis, listDailyAssetAnalyses, toDailyAssetAnalysisDTO } from "@/server/services/daily-asset-analysis.service";
import { createTrade, updateTradeSections } from "@/server/services/trades.service";
import { setReviewLifecycleStatus } from "@/server/services/trade-review.service";
import { getStrategyBoard, listBestTradeExamples, saveTimeframeAnalysis } from "@/server/services/strategy-board.service";
import { resyncTimeframeAnalysisAction, updateTimeframeAnalysisAction } from "@/actions/strategy-board.actions";
import type { TradeInput } from "@/lib/validation/trades";

/** Redesign Phase 4 — the Plan's strategy analysis board, real Postgres. */

const userIds: string[] = [];
afterAll(() => deleteTestUsers(...userIds));
const DAY = "2026-11-25";

function tradeInput(strategyId: string, direction: "LONG" | "SHORT"): TradeInput {
  return {
    strategyId, assetSymbol: "EURUSD", executionMinutes: 600, direction, higherTimeframeBias: direction === "LONG" ? "BULLISH" : "BEARISH",
    biasConfidencePercent: 70, selectedSession: null, expectedRR: 2, actualRR: null, performanceClosingPnlGross: 0, performanceClosingPnlNet: 0,
    psychPreTradeMindset: null, psychPostTradeReflection: null, psychLessonsLearned: null, psychWhatToWorkOn: null,
    allocations: [], propFirmExecutions: [], selectedConfluences: [], selectedExecution: [], selectedEntryModel: null,
    psychologyAnswers: { fomo: "no", riskManaged: "yes", followedExitPlan: "yes", alignedWithBias: "yes", influencedBySomeoneElseProfit: "no", influencedByOnlineOpinion: "no", outcomeWillInfluenceNext: "no", monitoringObsession: 10 },
  } as unknown as TradeInput;
}

async function closedTrade(userId: string, strategyId: string, dateKey: string, r: number, withImage: boolean) {
  const direction = r >= 0 ? "LONG" : "SHORT";
  const t = await createTrade(userId, dateKey, tradeInput(strategyId, direction));
  const stop = direction === "LONG" ? 1.095 : 1.105;
  const exit = direction === "LONG" ? 1.1 + r * 0.005 : 1.1 - r * 0.005;
  await updateTradeSections(userId, t.id, { actualEntry: 1.1, actualStopLoss: stop, actualExit: Number(exit.toFixed(5)) });
  await setReviewLifecycleStatus(userId, t.id, { status: "FULLY_CLOSED" });
  if (withImage) {
    const media = await prisma.mediaAsset.create({
      data: { userId, storageKey: `k-${t.id}`, fileName: `${t.id}.png`, mimeType: "image/png", fileSize: 10, url: `/media/${t.id}.png` },
    });
    await prisma.mediaAttachment.create({ data: { mediaId: media.id, ownerType: "TRADE", ownerId: t.id, category: "AFTER" } });
  }
  return t.id;
}

let userId: string;
let strategyId: string;
let analysisId: string;
let dailyId: string;
let h1Id: string;
let trendId: string;
let bosId: string;

beforeAll(async () => {
  const u = await createTestUser("board");
  userIds.push(u.id);
  userId = u.id;
  vi.mocked(requireUser).mockResolvedValue({ id: userId } as Awaited<ReturnType<typeof requireUser>>);
  strategyId = (await strategies.createStrategy(userId, { name: "London", description: undefined })).id;
  const h1 = await timeframes.createTimeframe(userId, strategyId, "H1");
  const daily = await timeframes.createTimeframe(userId, strategyId, "Daily");
  await timeframes.setTimeframeRole(userId, daily.id, "HTF", null);
  await timeframes.setTimeframeRole(userId, h1.id, "MTF", null);
  dailyId = daily.id;
  h1Id = h1.id;
  trendId = (await timeframes.createCheckpoint(userId, daily.id, "Trend")).id;
  bosId = (await timeframes.createCheckpoint(userId, h1.id, "Break of structure")).id;

  await runLive(async () => {
    const a = await createOrGetDailyAssetAnalysis(userId, DAY, "EURUSD");
    await updateDailyAssetAnalysis(userId, a.id, { activeStrategyId: strategyId });
    analysisId = a.id;
  });
});

describe("strategy board", () => {
  it("serves the live structure top-down; nothing is frozen until the first answer", async () => {
    const board = await getStrategyBoard(userId, strategyId);
    expect(board?.timeframes.map((t) => [t.name, t.role])).toEqual([["Daily", "HTF"], ["H1", "MTF"]]);
    const [row] = await runLive(() => listDailyAssetAnalyses(userId, DAY));
    expect(toDailyAssetAnalysisDTO(row).timeframeAnalysis).toBeNull();
  });

  it("the first answer freezes the structure; editing the strategy later doesn't change the saved day", async () => {
    const r = await updateTimeframeAnalysisAction(DAY, analysisId, { kind: "checkpoint", timeframeId: dailyId, checkpointId: trendId, checked: true });
    expect(r.success).toBe(true);
    await updateTimeframeAnalysisAction(DAY, analysisId, { kind: "notes", timeframeId: h1Id, notes: "BOS up into London" });

    await timeframes.createCheckpoint(userId, dailyId, "Premium / discount");
    await timeframes.renameTimeframe(userId, h1Id, "1H");

    const [row] = await runLive(() => listDailyAssetAnalyses(userId, DAY));
    const saved = toDailyAssetAnalysisDTO(row).timeframeAnalysis!;
    expect(saved.timeframes.map((t) => [t.name, t.checkpoints.length, t.checked, t.notes])).toEqual([
      ["Daily", 1, [trendId], ""],
      ["H1", 1, [], "BOS up into London"],
    ]);
  });

  it("concurrent answers don't overwrite each other (row-locked read-modify-write)", async () => {
    await Promise.all([
      saveTimeframeAnalysis(userId, analysisId, { kind: "notes", timeframeId: dailyId, notes: "Weekly open below" }),
      saveTimeframeAnalysis(userId, analysisId, { kind: "checkpoint", timeframeId: h1Id, checkpointId: bosId, checked: true }),
      saveTimeframeAnalysis(userId, analysisId, { kind: "checkpoint", timeframeId: dailyId, checkpointId: trendId, checked: false }),
    ]);
    const [row] = await runLive(() => listDailyAssetAnalyses(userId, DAY));
    const saved = toDailyAssetAnalysisDTO(row).timeframeAnalysis!;
    expect(saved.timeframes.map((t) => [t.checked, t.notes])).toEqual([
      [[], "Weekly open below"],
      [[bosId], "BOS up into London"],
    ]);
    // Restore the state the next test expects.
    await saveTimeframeAnalysis(userId, analysisId, { kind: "checkpoint", timeframeId: dailyId, checkpointId: trendId, checked: true });
    await saveTimeframeAnalysis(userId, analysisId, { kind: "checkpoint", timeframeId: h1Id, checkpointId: bosId, checked: false });
    await saveTimeframeAnalysis(userId, analysisId, { kind: "notes", timeframeId: dailyId, notes: "" });
  });

  it("explicit resync takes the new structure and keeps answers that still apply", async () => {
    const r = await resyncTimeframeAnalysisAction(DAY, analysisId);
    expect(r.success && r.snapshot.timeframes.map((t) => [t.name, t.checkpoints.length, t.checked, t.notes])).toEqual([
      ["Daily", 2, [trendId], ""],
      ["1H", 1, [], "BOS up into London"],
    ]);
  });

  it("rejects a wrong trading day, an unknown checkpoint, and another user's analysis", async () => {
    expect(await updateTimeframeAnalysisAction("2026-11-26", analysisId, { kind: "notes", timeframeId: dailyId, notes: "x" })).toMatchObject({
      success: false,
      error: expect.stringMatching(/different trading day/),
    });
    expect(await updateTimeframeAnalysisAction(DAY, analysisId, { kind: "checkpoint", timeframeId: dailyId, checkpointId: bosId, checked: true })).toMatchObject({
      success: false,
    });
    const stranger = await createTestUser("board-stranger");
    userIds.push(stranger.id);
    await expect(saveTimeframeAnalysis(stranger.id, analysisId, { kind: "notes", timeframeId: dailyId, notes: "x" })).rejects.toThrow("Asset analysis not found.");
  });
});

describe("best trade examples", () => {
  it("are settled LIVE winners of this strategy with a chart, ranked by R — never backtest trades or chartless ones", async () => {
    const big = await runLive(() => closedTrade(userId, strategyId, "2026-11-02", 3, true));
    const small = await runLive(() => closedTrade(userId, strategyId, "2026-11-03", 1, true));
    await runLive(() => closedTrade(userId, strategyId, "2026-11-04", 5, false)); // no chart
    await runLive(() => closedTrade(userId, strategyId, "2026-11-05", -1, true)); // a loss
    const run = await createBacktestRun(userId, createBacktestRunSchema.parse({ name: "BT", assets: ["EURUSD"], startDate: "2026-10-01", endDate: "2026-10-30" }));
    await runInBacktestRun(userId, run.id, () => closedTrade(userId, strategyId, "2026-10-06", 8, true));

    const examples = await listBestTradeExamples(userId, strategyId);
    expect(examples.map((e) => [e.tradeId, e.realizedR])).toEqual([
      [big, 3],
      [small, 1],
    ]);
    expect(examples[0].image.category).toBe("AFTER");
  });
});

it("captures the intended scenario independently of the actual trade and later changes to Today", async () => {
  await runLive(async () => {
    const plan = await prisma.strategySetupType.create({
      data: { strategyId, userId, name: "Plan test", scenarios: { create: { name: "Range", direction: "NEUTRAL" } } },
      include: { scenarios: true },
    });
    const scenarioId = plan.scenarios[0].id;
    await expect(saveTimeframeAnalysis(userId, analysisId, { kind: "scenario", scenarioId: "missing" })).rejects.toThrow(
      "no longer available",
    );
    const saved = await saveTimeframeAnalysis(userId, analysisId, { kind: "scenario", scenarioId });
    expect(saved.plannedScenario?.name).toBe("Plan test / Range");
    const trade = await createTrade(userId, DAY, tradeInput(strategyId, "LONG"));
    await saveTimeframeAnalysis(userId, analysisId, { kind: "scenario", scenarioId: null });
    const frozen = await prisma.trade.findFirstOrThrow({ where: { id: trade.id, userId } });
    expect(frozen.strategyExecutionSnapshot).toMatchObject({ analysis: { plannedScenario: { id: scenarioId } } });
    expect(frozen.setupScenarioId).toBeNull();
  });
});
