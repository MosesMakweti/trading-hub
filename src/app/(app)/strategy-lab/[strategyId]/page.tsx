import { getCelebrationPreferences } from "@/server/services/achievements.service";
import { notFound } from "next/navigation";

import { requireUser } from "@/server/guards";
import { loadPlanRows } from "@/server/services/analytics-canonical.service";
import {
  buildFinalizedRCurve,
  summarizeRDrawdown,
  toStrategyPerformanceSummary,
} from "@/domain/analytics/canonical-aggregations";
import { getStrategyExpectancy } from "@/server/services/analytics.service";
import { loadStrategyWorkspace } from "@/server/services/strategy-workspace.service";
import { FadeIn } from "@/components/shared/motion";
import { StrategyWorkspace } from "@/components/strategy-lab/strategy-workspace";

export default async function StrategyWorkspacePage({
  params,
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>;
  params: Promise<{ strategyId: string }>;
}) {
  const { strategyId } = await params;
  const user = await requireUser();
  const [data, rows, liveExpectancy, prefs] = await Promise.all([
    loadStrategyWorkspace(user.id, strategyId),
    loadPlanRows(user.id, { strategyId }),
    getStrategyExpectancy(user.id, strategyId),
    getCelebrationPreferences(user.id).catch(() => ({ animations: false })),
  ]);
  if (!data) notFound();
  const performance = toStrategyPerformanceSummary(rows);
  const curve = buildFinalizedRCurve(rows);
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
      total: group.some((r) => r.realizedR != null) ? s.totalRR : null,
      wins: s.winRate,
      adherence: s.averageAdherencePercent,
      expectancy: s.expectancy,
    };
  });

  return (
    <FadeIn>
      <StrategyWorkspace
        celebrate={prefs.animations}
        initialSection={(await searchParams).section}
        {...data}
        breakdown={breakdown}
        performance={performance}
        curve={curve.map(({ dateKey, cumulativeR }) => ({ dateKey, cumulativeR }))}
        drawdown={summarizeRDrawdown(curve)?.maxDrawdownR ?? null}
        hasRealized={rows.some((r) => r.isExecuted && r.realizedR != null)}
        liveExpectancy={liveExpectancy}
      />
    </FadeIn>
  );
}
