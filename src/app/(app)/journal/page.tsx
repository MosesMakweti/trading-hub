import { listTradePreviewImages } from "@/server/services/media.service";
import { requireUser } from "@/server/guards";
import { listNoteDateKeys } from "@/server/services/journal.service";
import { listDailyPerformanceSummaries } from "@/server/services/close-day.service";
import { getTraderTodayKey } from "@/server/services/trader-time.service";
import { listAllTrades } from "@/server/services/trades.service";
import { listExecutionsForTrades } from "@/server/services/trade-executions.service";
import { toTradeWorkspaceDTO } from "@/server/services/trade-workspace.mapper";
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
    listAllTrades(id),
  ]);
  const ids = trades.map((t) => t.id);
  const [previews, fills] = await Promise.all([listTradePreviewImages(id, ids), listExecutionsForTrades(id, ids)]);
  const executions = Map.groupBy(fills, (e) => e.tradeId);
  const rows = trades.map((raw) => {
    const t = toTradeWorkspaceDTO(raw);
    const snapshot = raw.setupValidationSnapshot as unknown as SetupValidationSnapshot | null;
    return {
      id: t.id,
      preview: previews.get(t.id),
      tradeNumber: t.tradeNumber,
      dateKey: t.dateKey,
      executionMinutes: t.executionMinutes,
      assetSymbol: t.assetSymbol,
      direction: t.direction,
      sessionName: t.sessionName,
      strategyName: t.strategyName,
      setup: snapshot?.setupType?.name ?? null,
      entryModel: t.entryModelName,
      status: t.status,
      lifecycle: t.reviewLifecycleStatus,
      actualEntry: t.actualEntry,
      actualExit: t.actualExit,
      actualStopLoss: t.actualStopLoss,
      target: t.targets[0]?.targetPrice ?? null,
      actualRR: t.actualRR,
      expectedRR: t.expectedRR,
      net: t.performancePnlNet,
      adherencePercent: t.adherencePercent,
      psychology: t.psychology ? { grade: t.psychology.grade } : null,
      tags: [...t.confluenceLabels, ...t.executionLabels].map((c) => c.name),
      accounts: [
        ...raw.allocations.map((a) => ({ id: a.tradingAccount.id, name: a.tradingAccount.name })),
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
