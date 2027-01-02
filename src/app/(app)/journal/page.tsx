import { listTradePreviewImages } from "@/server/services/media.service";
import { requireUser } from "@/server/guards";
import { listNoteDateKeys } from "@/server/services/journal.service";
import { listDailyPerformanceSummaries } from "@/server/services/close-day.service";
import { getTraderTodayKey } from "@/server/services/trader-time.service";
import { prisma } from "@/server/db";
import { utcDateToKey } from "@/lib/date";
import { executionSnapshot, resolveSelectedTags } from "@/server/services/selected-tags";
import type { SetupValidationSnapshot } from "@/domain/trades/setup-validation";
import { JournalCalendar } from "@/components/journal/journal-calendar";
import { JournalHero } from "@/components/journal/journal-hero";
import { RecordBook } from "@/components/journal/record-book";

export default async function JournalPage() {
  const { id } = await requireUser();
  const [noteDates, days, todayKey, trades] = await Promise.all([
    listNoteDateKeys(id),
    listDailyPerformanceSummaries(id),
    getTraderTodayKey(id),
    prisma.trade.findMany({
      where: { userId: id },
      orderBy: [{ tradeDate: "desc" }, { executionMinutes: "desc" }],
      select: {
        id: true, tradeDate: true, tradeNumber: true, executionMinutes: true, direction: true,
        assetSymbol: true, selectedSession: true, strategyNameSnapshot: true, setupValidationSnapshot: true,
        selectedEntryModel: true, status: true, reviewLifecycleStatus: true, actualEntry: true,
        actualExit: true, actualStopLoss: true, actualRR: true, expectedRR: true, adherencePercent: true,
        selectedConfluences: true, selectedExecution: true, strategyExecutionSnapshot: true,
        psychology: { select: { grade: true } },
        plannedTargets: { orderBy: { targetOrder: "asc" }, take: 1, select: { targetPrice: true } },
        allocations: { select: { closingPnlNet: true, tradingAccount: { select: { id: true, name: true, kind: true } } } },
      },
    }),
  ]);
  const ids = trades.map((t) => t.id);
  const [previews, fills] = await Promise.all([
    listTradePreviewImages(id, ids),
    prisma.tradeAccountExecution.findMany({
      where: { userId: id, tradeId: { in: ids } },
      select: { tradeId: true, propFirmAccountId: true, propFirmAccount: { select: { displayName: true } } },
      orderBy: { createdAt: "asc" },
    }),
  ]);
  const executions = Map.groupBy(fills, (e) => e.tradeId);
  const rows = trades.map((t) => {
    const tags = executionSnapshot(t.strategyExecutionSnapshot);
    const snapshot = t.setupValidationSnapshot as unknown as SetupValidationSnapshot | null;
    return {
      id: t.id,
      preview: previews.get(t.id),
      tradeNumber: t.tradeNumber ?? 0,
      dateKey: utcDateToKey(t.tradeDate),
      executionMinutes: t.executionMinutes,
      assetSymbol: t.assetSymbol,
      direction: t.direction,
      sessionName: t.selectedSession,
      strategyName: t.strategyNameSnapshot,
      setup: snapshot?.setupType?.name ?? null,
      entryModel: t.selectedEntryModel,
      status: t.status,
      lifecycle: t.reviewLifecycleStatus,
      actualEntry: t.actualEntry?.toNumber() ?? null,
      actualExit: t.actualExit?.toNumber() ?? null,
      actualStopLoss: t.actualStopLoss?.toNumber() ?? null,
      target: t.plannedTargets[0]?.targetPrice.toNumber() ?? null,
      actualRR: t.actualRR?.toNumber() ?? null,
      expectedRR: t.expectedRR?.toNumber() ?? null,
      net: t.allocations.find(a => a.tradingAccount.kind === "PERFORMANCE")?.closingPnlNet?.toNumber() ?? null,
      adherencePercent: t.adherencePercent,
      psychology: t.psychology ? { grade: t.psychology.grade } : null,
      tags: [
        ...resolveSelectedTags(t.selectedConfluences, tags.confluences, []),
        ...resolveSelectedTags(t.selectedExecution, tags.execution, []),
      ].map((c) => c.name),
      accounts: [
        ...t.allocations.map((a) => ({ id: a.tradingAccount.id, name: a.tradingAccount.name })),
        ...(executions.get(t.id) ?? []).map((e) => ({
          id: e.propFirmAccountId,
          name: e.propFirmAccount.displayName,
        })),
      ],
    };
  });
  return (
    <div className="journal-book">
      <JournalHero days={days} noteDayCount={noteDates.length} todayKey={todayKey} />
      <RecordBook rows={rows} todayKey={todayKey}>
        <JournalCalendar noteDates={noteDates} dailyPerformance={days} todayKey={todayKey} />
      </RecordBook>
    </div>
  );
}
