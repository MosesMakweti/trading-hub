"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/server/db";
import { requireUser } from "@/server/guards";
import { utcDateToKey } from "@/lib/date";
import { runInRecordScope } from "@/server/workspace/action-scope";
import { dayEditableGuard } from "@/actions/day-guard";
import { timeframeAnalysisPatchSchema } from "@/lib/validation/strategy-board";
import { safeActionMessage } from "@/server/action-errors";
import * as board from "@/server/services/strategy-board.service";
import type { StrategyBoardDTO } from "@/server/services/strategy-board.service";
import type { TimeframeAnalysisSnapshot } from "@/domain/today/timeframe-analysis";

type Failure = { success: false; error: string };
type SnapshotResult = { success: true; snapshot: TimeframeAnalysisSnapshot } | Failure;

/** Read-only: the strategy's live structure, refresher sections and best examples. */
export async function loadStrategyBoardAction(strategyId: string): Promise<{ success: true; board: StrategyBoardDTO } | Failure> {
  const user = await requireUser();
  try {
    const data = await board.getStrategyBoard(user.id, strategyId);
    if (!data) return { success: false, error: "Strategy not found." };
    return { success: true, board: data };
  } catch (error) {
    return { success: false, error: safeActionMessage(error, "Could not load the strategy.", "strategy-board") };
  }
}

/** The analysis's own trading day must match the date the client sent (same rule as tradeDayGuard). */
async function analysisDayGuard(userId: string, analysisId: string, dateKey: string): Promise<Failure | null> {
  const row = await prisma.dailyAssetAnalysis.findFirst({
    where: { id: analysisId, userId, deletedAt: null },
    select: { tradingDay: { select: { date: true } } },
  });
  if (!row) return { success: false, error: "Asset analysis not found." };
  if (utcDateToKey(row.tradingDay.date) !== dateKey) {
    return { success: false, error: "This analysis belongs to a different trading day. Reload the page and try again." };
  }
  return null;
}

export async function updateTimeframeAnalysisAction(dateKey: string, analysisId: string, input: unknown): Promise<SnapshotResult> {
  const user = await requireUser();
  return runInRecordScope(user.id, { analysis: analysisId }, "write", async () => {
    const wrongDay = await analysisDayGuard(user.id, analysisId, dateKey);
    if (wrongDay) return wrongDay;
    const blocked = await dayEditableGuard(user.id, dateKey);
    if (blocked) return blocked;
    const parsed = timeframeAnalysisPatchSchema.safeParse(input);
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
    try {
      const snapshot = await board.saveTimeframeAnalysis(user.id, analysisId, parsed.data);
      revalidatePath("/today");
      return { success: true, snapshot };
    } catch (error) {
      return { success: false, error: safeActionMessage(error, "Could not save the analysis.", "strategy-board") };
    }
  });
}

export async function resyncTimeframeAnalysisAction(dateKey: string, analysisId: string): Promise<SnapshotResult> {
  const user = await requireUser();
  return runInRecordScope(user.id, { analysis: analysisId }, "write", async () => {
    const wrongDay = await analysisDayGuard(user.id, analysisId, dateKey);
    if (wrongDay) return wrongDay;
    const blocked = await dayEditableGuard(user.id, dateKey);
    if (blocked) return blocked;
    try {
      const snapshot = await board.resyncTimeframeAnalysisWithStrategy(user.id, analysisId);
      revalidatePath("/today");
      return { success: true, snapshot };
    } catch (error) {
      return { success: false, error: safeActionMessage(error, "Could not update the analysis.", "strategy-board") };
    }
  });
}
