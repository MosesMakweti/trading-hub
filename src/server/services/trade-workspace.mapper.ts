import { psychologyAnswersSchema } from "@/lib/validation/psychology";
import { utcDateToKey } from "@/lib/date";
import { executedAtFromTrade } from "@/domain/trades/lifecycle";
import { executionSnapshot, resolveSelectedTags } from "@/server/services/selected-tags";
import type { TradeWithWorkspaceRelations } from "@/server/services/trades.service";
import type { TradeWorkspaceDTO } from "@/types/trades";

/**
 * Maps a fully-included Trade row to the Trade Workspace DTO. Shared by the trade
 * workspace page and the Today workspace so both render the exact same case-file
 * sections. `tradeNumber` and `status` are persisted columns (no derivation).
 */
export function toTradeWorkspaceDTO(trade: TradeWithWorkspaceRelations): TradeWorkspaceDTO {
  const performance = trade.allocations.find((a) => a.tradingAccount.kind === "PERFORMANCE");

  // SOT: selections are stored by name on the trade and colored from the frozen
  // strategy snapshot (pre-SOT trades were backfilled by name in P9).
  const snapshot = executionSnapshot(trade.strategyExecutionSnapshot);
  const sessionName = trade.selectedSession ?? null;
  const sessionColor =
    (sessionName &&
      (snapshot.sessions?.find((s) => s.name.toLowerCase() === sessionName.toLowerCase())
        ?.color as TradeWorkspaceDTO["sessionColor"])) ||
    null;

  // Of the confluences that were missing at save time, which were mandatory (for
  // the "Invalid Setup" state) — derived from the frozen snapshot's core flags.
  const missing = (trade.missingConfluences as string[] | null) ?? [];
  const mandatoryNames = new Set(
    (snapshot.confluences ?? []).filter((c) => c.mandatory).map((c) => c.name.toLowerCase()),
  );
  const missingMandatory = missing.filter((n) => mandatoryNames.has(n.toLowerCase()));

  return {
    id: trade.id,
    dateKey: utcDateToKey(trade.tradeDate),
    tradeNumber: trade.tradeNumber ?? 0,
    assetSymbol: trade.assetSymbol,
    assetLabel: null,
    direction: trade.direction,
    executionMinutes: trade.executionMinutes,
    sessionName,
    sessionColor,
    higherTimeframeBias: trade.higherTimeframeBias,
    biasConfidencePercent: trade.biasConfidencePercent,
    dailyBiasSnapshot: trade.dailyBiasSnapshot as TradeWorkspaceDTO["dailyBiasSnapshot"],
    expectedRR: trade.expectedRR ? trade.expectedRR.toNumber() : null,
    actualRR: trade.actualRR ? trade.actualRR.toNumber() : null,
    targets: trade.plannedTargets.map((pt) => ({
      targetOrder: pt.targetOrder,
      label: pt.label,
      targetPrice: pt.targetPrice.toNumber(),
      plannedClosePercent: pt.plannedClosePercent ? pt.plannedClosePercent.toNumber() : null,
    })),
    entryModelName: trade.selectedEntryModel,
    // Only link to the strategy while it still exists (not soft-deleted); the
    // name/version always come from the snapshot.
    strategyId: trade.strategy && !trade.strategy.deletedAt ? trade.strategy.id : null,
    strategyName: trade.strategyNameSnapshot,
    strategyVersion: trade.strategyVersionSnapshot,
    confluenceLabels: resolveSelectedTags(trade.selectedConfluences, snapshot.confluences, []),
    executionLabels: resolveSelectedTags(trade.selectedExecution, snapshot.execution, []),
    confluencePercent: trade.confluencePercent,
    executionPercent: trade.executionPercent,
    tradeQualityPercent: trade.tradeQualityPercent,
    setupScore: trade.setupScore,
    setupRating: trade.setupRating as TradeWorkspaceDTO["setupRating"],
    setupValid: trade.setupValid,
    missingMandatory,
    accounts: trade.allocations.map((a) => ({
      name: a.tradingAccount.name,
      kind: a.tradingAccount.kind as TradeWorkspaceDTO["accounts"][number]["kind"],
      riskInputType: a.riskInputType,
      riskValue: a.riskValue.toNumber(),
      closingPnlGross: a.closingPnlGross?.toNumber() ?? null,
      closingPnlNet: a.closingPnlNet?.toNumber() ?? null,
    })),
    // Stage C: null (no allocation row, or not settled yet) is preserved as
    // null — this used to coalesce to 0, which is exactly what made the
    // Performance Account look settled-at-zero before it had actually
    // settled at all.
    performancePnlGross: performance?.closingPnlGross?.toNumber() ?? null,
    performancePnlNet: performance?.closingPnlNet?.toNumber() ?? null,
    performanceRisk: trade.performanceRiskSnapshot
      ? {
          riskPercent: trade.performanceRiskSnapshot.riskPercent.toNumber(),
          riskAmount: trade.performanceRiskSnapshot.riskAmount.toNumber(),
          initialStop: trade.performanceRiskSnapshot.initialStop?.toNumber() ?? null,
          realizedR: trade.performanceRiskSnapshot.realizedR?.toNumber() ?? null,
          settled: trade.performanceRiskSnapshot.settledAt != null,
        }
      : null,
    preTradeNotes: trade.psychPreTradeMindset,
    postTradeReflection: trade.psychPostTradeReflection,
    lessonsLearned: trade.psychLessonsLearned,
    whatToWorkOn: trade.psychWhatToWorkOn,
    plannedEntry: trade.plannedEntry ? trade.plannedEntry.toNumber() : null,
    plannedStopLoss: trade.plannedStopLoss ? trade.plannedStopLoss.toNumber() : null,
    plannedTarget: trade.plannedTarget ? trade.plannedTarget.toNumber() : null,
    marketContext: trade.marketContext,
    areasOfInterest: trade.areasOfInterest,
    reasonForTrade: trade.reasonForTrade,
    actualEntry: trade.actualEntry ? trade.actualEntry.toNumber() : null,
    actualExit: trade.actualExit ? trade.actualExit.toNumber() : null,
    actualStopLoss: trade.actualStopLoss ? trade.actualStopLoss.toNumber() : null,
    executionNotes: trade.executionNotes,
    whatWentWell: trade.whatWentWell,
    whatWentWrong: trade.whatWentWrong,
    whatSurprisedMe: trade.whatSurprisedMe,
    whatCouldImprove: trade.whatCouldImprove,
    wouldTakeAgain: trade.wouldTakeAgain,
    tradeIntent: trade.tradeIntent,
    psychology: trade.psychology && psychologyAnswersSchema.safeParse(trade.psychology.answers).success
      ? {
          rawScore: trade.psychology.rawScore,
          percent: trade.psychology.psychologyPercent,
          grade: trade.psychology.grade,
        }
      : null,
    psychologyAnswers:
      (trade.psychology?.answers as Record<string, string | number> | undefined) ?? {},
    adherenceAnswers: (trade.adherenceAnswers as Record<string, boolean> | null) ?? {},
    adherencePercent: trade.adherencePercent,
    reviewLifecycleStatus: trade.reviewLifecycleStatus,
    cancellationReason: trade.cancellationReason,
    preTradeMoodTags: trade.preTradeMoodTags,
    preTradeMoodIntensity: trade.preTradeMoodIntensity,
    preTradeMoodNote: trade.preTradeMoodNote,
    status: trade.status,
    createdAt: trade.createdAt.toISOString(),
    updatedAt: trade.updatedAt.toISOString(),
    executedAt: executedAtFromTrade(trade.tradeDate, trade.executionMinutes).toISOString(),
    closedAt: trade.closedAt?.toISOString() ?? null,
    reviewedAt: trade.reviewedAt?.toISOString() ?? null,
  };
}
