import { Prisma } from "@prisma/client";

import { prisma } from "@/server/db";
import { runLive } from "@/server/workspace/scope";
import { utcDateToKey } from "@/lib/date";
import { listMediaForOwners, type MediaItemDTO } from "@/server/services/media.service";
import {
  applyTimeframeAnalysisPatch,
  buildTimeframeAnalysis,
  orderTimeframes,
  parseTimeframeAnalysis,
  resyncTimeframeAnalysis,
  type StrategyStructure,
  type TimeframeAnalysisPatch,
  type TimeframeAnalysisSnapshot,
} from "@/domain/today/timeframe-analysis";

/**
 * Today Plan · strategy analysis board (Redesign Phase 4). Reads the active
 * strategy's live structure (Strategy Lab owns it) and the per-asset frozen
 * analysis (DailyAssetAnalysis.timeframeAnalysis). Strategy Lab data is only
 * ever read here; nothing on the strategy is written from Today.
 */

export interface BestTradeExampleDTO {
  tradeId: string;
  dateKey: string;
  assetSymbol: string;
  direction: "LONG" | "SHORT";
  realizedR: number;
  entryModel: string | null;
  image: MediaItemDTO;
}

export interface StrategyBoardDTO {
  scenarios: import("@/domain/today/timeframe-analysis").PlannedScenario[];
  strategy: { id: string; name: string; version: number };
  /** Live structure, ordered top-down (HTF → MTF → LTF → custom → uncategorised). */
  timeframes: StrategyStructure["timeframes"];
  frameworkSteps: { id: string; title: string; description: unknown }[];
  entryModels: {
    id: string;
    name: string;
    conditions: unknown;
    confirmationChecklist: unknown;
    invalidation: unknown;
    stopPlacement: unknown;
    targetLogic: unknown;
  }[];
  management: {
    takeProfitPhilosophy: unknown;
    initialStopPlacement: unknown;
    breakEvenRules: unknown;
    trailingStopRules: unknown;
    maxRiskPercent: number | null;
    maxDailyRiskPercent: number | null;
    maxTradesPerDay: number | null;
  } | null;
  bestExamples: BestTradeExampleDTO[];
}

export const BEST_EXAMPLE_LIMIT = 5;

async function loadStructure(userId: string, strategyId: string, db: Db = prisma): Promise<StrategyStructure | null> {
  const s = await db.strategy.findFirst({
    where: { id: strategyId, userId, deletedAt: null },
    select: {
      id: true,
      name: true,
      version: true,
      timeframes: {
        where: { deletedAt: null },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          role: true,
          roleLabel: true,
          checkpoints: { where: { deletedAt: null }, orderBy: { sortOrder: "asc" }, select: { id: true, title: true } },
        },
      },
    },
  });
  return s;
}

/**
 * The strategy's best real examples: settled, executed LIVE trades of this
 * strategy that have a screenshot, ranked by realised R (ties: most recent).
 * Derived, never curated or fabricated — a strategy with no such trades
 * simply has no examples. Always read in the LIVE scope, so a backtest trade
 * never appears as a live example.
 */
export async function listBestTradeExamples(userId: string, strategyId: string, limit = BEST_EXAMPLE_LIMIT): Promise<BestTradeExampleDTO[]> {
  return runLive(async () => {
    const trades = await prisma.trade.findMany({
      where: {
        userId,
        strategyId,
        deletedAt: null,
        actualEntry: { not: null },
        NOT: { reviewLifecycleStatus: "CANCELLED_NEVER_TRIGGERED" },
        performanceRiskSnapshot: { settledAt: { not: null }, realizedR: { gt: 0 } },
      },
      select: {
        id: true,
        tradeDate: true,
        assetSymbol: true,
        direction: true,
        selectedEntryModel: true,
        performanceRiskSnapshot: { select: { realizedR: true } },
      },
      orderBy: [{ performanceRiskSnapshot: { realizedR: "desc" } }, { tradeDate: "desc" }],
      take: 60,
    });
    if (trades.length === 0) return [];
    const media = await listMediaForOwners(userId, "TRADE", trades.map((t) => t.id));
    const examples: BestTradeExampleDTO[] = [];
    for (const t of trades) {
      const images = (media.get(t.id) ?? []).filter((m) => m.mimeType.startsWith("image/"));
      // Prefer the after-trade chart (the outcome), then the before chart, then anything.
      const image = images.find((m) => m.category === "AFTER") ?? images.find((m) => m.category === "BEFORE") ?? images[0];
      if (!image) continue;
      examples.push({
        tradeId: t.id,
        dateKey: utcDateToKey(t.tradeDate),
        assetSymbol: t.assetSymbol,
        direction: t.direction,
        realizedR: Number(t.performanceRiskSnapshot?.realizedR ?? 0),
        entryModel: t.selectedEntryModel,
        image,
      });
      if (examples.length >= limit) break;
    }
    return examples;
  });
}

export async function getStrategyBoard(userId: string, strategyId: string): Promise<StrategyBoardDTO | null> {
  const structure = await loadStructure(userId, strategyId);
  if (!structure) return null;
  const [frameworkSteps, entryModels, management, bestExamples, scenarios] = await Promise.all([
    prisma.strategyFrameworkStep.findMany({
      where: { strategyId, deletedAt: null },
      orderBy: { sortOrder: "asc" },
      select: { id: true, title: true, description: true },
    }),
    prisma.strategyEntryModel.findMany({
      where: { strategyId, deletedAt: null },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        name: true,
        conditions: true,
        confirmationChecklist: true,
        invalidation: true,
        stopPlacement: true,
        targetLogic: true,
      },
    }),
    prisma.strategyTradeManagement.findUnique({ where: { strategyId } }),
    listBestTradeExamples(userId, strategyId),
    prisma.strategySetupScenario.findMany({
      where: { deletedAt: null, setupType: { strategyId, userId, deletedAt: null } },
      select: { id: true, name: true, direction: true, setupTypeId: true, setupType: { select: { name: true } } },
      orderBy: { sortOrder: "asc" },
    }),
  ]);
  return {
    scenarios: scenarios.map((s) => ({
      id: s.id,
      setupTypeId: s.setupTypeId,
      direction: s.direction,
      name: s.setupType.name + " / " + s.name,
      revision: structure.version,
    })),
    strategy: { id: structure.id, name: structure.name, version: structure.version },
    timeframes: orderTimeframes(structure.timeframes),
    frameworkSteps,
    entryModels,
    management: management
      ? {
          takeProfitPhilosophy: management.takeProfitPhilosophy,
          initialStopPlacement: management.initialStopPlacement,
          breakEvenRules: management.breakEvenRules,
          trailingStopRules: management.trailingStopRules,
          maxRiskPercent: management.maxRiskPercent == null ? null : Number(management.maxRiskPercent),
          maxDailyRiskPercent: management.maxDailyRiskPercent,
          maxTradesPerDay: management.maxTradesPerDay,
        }
      : null,
    bestExamples,
  };
}

type Db = Pick<typeof prisma, "dailyAssetAnalysis" | "strategy" | "strategySetupScenario">;

async function loadOwnedAnalysis(db: Db, userId: string, analysisId: string) {
  const row = await db.dailyAssetAnalysis.findFirst({
    where: { id: analysisId, userId, deletedAt: null },
    select: { id: true, activeStrategyId: true, timeframeAnalysis: true },
  });
  if (!row) throw new Error("Asset analysis not found.");
  return row;
}

async function write(db: Db, analysisId: string, userId: string, snapshot: TimeframeAnalysisSnapshot) {
  await db.dailyAssetAnalysis.updateMany({
    where: { id: analysisId, userId, deletedAt: null },
    data: { timeframeAnalysis: snapshot as unknown as Prisma.InputJsonValue },
  });
}

/**
 * Records one answer on the board. The first answer freezes the active
 * strategy's structure into the analysis; later answers write into that
 * frozen copy. Choosing a different strategy for the asset starts a fresh
 * snapshot (the old one belonged to the other strategy).
 */
export async function saveTimeframeAnalysis(
  userId: string,
  analysisId: string,
  patch: TimeframeAnalysisPatch | { kind: "scenario"; scenarioId: string | null },
  now = new Date(),
): Promise<TimeframeAnalysisSnapshot> {
  return withAnalysisLock(analysisId, async (db) => {
    const row = await loadOwnedAnalysis(db, userId, analysisId);
    if (!row.activeStrategyId) throw new Error("Choose a strategy for this asset first.");
    let snapshot = parseTimeframeAnalysis(row.timeframeAnalysis);
    if (!snapshot || snapshot.strategyId !== row.activeStrategyId) {
      const structure = await loadStructure(userId, row.activeStrategyId, db);
      if (!structure) throw new Error("Strategy not found.");
      snapshot = buildTimeframeAnalysis(structure, now);
    }
    if (patch.kind === "scenario") {
      const s = patch.scenarioId
        ? await db.strategySetupScenario.findFirst({
            where: {
              id: patch.scenarioId,
              deletedAt: null,
              setupType: { userId, strategyId: row.activeStrategyId, deletedAt: null, strategy: { deletedAt: null } },
            },
            select: {
              id: true,
              name: true,
              direction: true,
              setupTypeId: true,
              setupType: { select: { name: true, strategy: { select: { version: true } } } },
            },
          })
        : null;
      if (patch.scenarioId && !s) throw new Error("This scenario is no longer available in the active strategy.");
      const next = {
        ...snapshot,
        plannedScenario: s
          ? {
              id: s.id,
              name: s.setupType.name + " / " + s.name,
              direction: s.direction,
              setupTypeId: s.setupTypeId,
              revision: s.setupType.strategy.version,
            }
          : null,
      };
      await write(db, analysisId, userId, next);
      return next;
    }
    const next = applyTimeframeAnalysisPatch(snapshot, patch);
    if (!next) throw new Error("That timeframe or checkpoint is no longer part of this analysis. Reload and try again.");
    await write(db, analysisId, userId, next);
    return next;
  });
}

/**
 * Answers arrive in quick succession (a tick, then a notes autosave), and each
 * is a read-modify-write of one JSON value — so they are serialised per
 * analysis with a row lock, or the later write would drop the earlier answer.
 */
function withAnalysisLock<T>(analysisId: string, fn: (db: Db) => Promise<T>): Promise<T> {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "DailyAssetAnalysis" WHERE id = ${analysisId} FOR UPDATE`;
    return fn(tx as unknown as Db);
  });
}

/** Explicit "update to the current strategy" — keeps every answer that still has a home. */
export async function resyncTimeframeAnalysisWithStrategy(userId: string, analysisId: string, now = new Date()) {
  return withAnalysisLock(analysisId, async (db) => {
    const row = await loadOwnedAnalysis(db, userId, analysisId);
    if (!row.activeStrategyId) throw new Error("Choose a strategy for this asset first.");
    const structure = await loadStructure(userId, row.activeStrategyId, db);
    if (!structure) throw new Error("Strategy not found.");
    const next = resyncTimeframeAnalysis(parseTimeframeAnalysis(row.timeframeAnalysis), structure, now);
    await write(db, analysisId, userId, next);
    return next;
  });
}
