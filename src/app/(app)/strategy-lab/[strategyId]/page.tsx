import { notFound } from "next/navigation";

import { requireUser } from "@/server/guards";
import { loadPlanRows } from "@/server/services/analytics-canonical.service";
import { toStrategyPerformanceSummary } from "@/domain/analytics/canonical-aggregations";
import { getStrategyExpectancy } from "@/server/services/analytics.service";
import { loadStrategyWorkspace } from "@/server/services/strategy-workspace.service";
import { FadeIn } from "@/components/shared/motion";
import { StrategyWorkspace } from "@/components/strategy-lab/strategy-workspace";

export default async function StrategyWorkspacePage({
  params,
}: {
  params: Promise<{ strategyId: string }>;
}) {
  const { strategyId } = await params;
  const user = await requireUser();
  const [data, rows, liveExpectancy] = await Promise.all([
    loadStrategyWorkspace(user.id, strategyId),
    loadPlanRows(user.id, {strategyId}),
    getStrategyExpectancy(user.id, strategyId),
  ]);
  if (!data) notFound();
  const performance = toStrategyPerformanceSummary(rows);
  const groups = new Map<string, typeof rows>();
  for (const row of rows) {
    if (!row.isExecuted) continue;
    if (!groups.has(row.planLabel)) groups.set(row.planLabel, []);
    groups.get(row.planLabel)!.push(row);
  }
  const breakdown = Array.from(groups, ([label, group]) => {
    const s = toStrategyPerformanceSummary(group);
    return {
      label,
      trades: s.totalTrades,
      total: s.totalRR,
      wins: s.winRate,
      adherence: s.averageAdherencePercent,
      expectancy: s.expectancy,
    };
  });

  return (
    <FadeIn>
      <StrategyWorkspace {...data} breakdown={breakdown} performance={performance} liveExpectancy={liveExpectancy} />
    </FadeIn>
  );
}
