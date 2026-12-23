import { requireUser } from "@/server/guards";
import { prisma } from "@/server/db";
import { loadPlanRows } from "@/server/services/analytics-canonical.service";
import { toStrategyPerformanceSummary } from "@/domain/analytics/canonical-aggregations";
import { StrategyLabView } from "@/components/strategy-lab/strategy-lab-view";

export default async function StrategyLabPage() {
  const user = await requireUser();
  const [strategies, rows] = await Promise.all([
    prisma.strategy.findMany({
      where: { userId: user.id, isExperiment: false, deletedAt: null },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        name: true,
        description: true,
        applicableAssets: true,
        status: true,
        version: true,
        createdAt: true,
        updatedAt: true,
        setupTypes: { where: { deletedAt: null }, orderBy: { sortOrder: "asc" }, select: { name: true } },
        timeframes: { where: { deletedAt: null }, orderBy: { sortOrder: "asc" }, select: { name: true } },
      },
    }),
    loadPlanRows(user.id, {}),
  ]);
  const byStrategy = Map.groupBy(rows, (r) => r.strategyId);
  return (
    <StrategyLabView
      strategies={strategies.map(({ setupTypes, timeframes, ...s }) => {
        const trades = byStrategy.get(s.id) ?? [];
        const setups = Map.groupBy(
          trades.filter((r) => r.isExecuted && r.setupTypeName),
          (r) => r.setupTypeName!,
        );
        return {
          ...s,
          createdAt: s.createdAt.toISOString(),
          updatedAt: s.updatedAt.toISOString(),
          models: setupTypes.map((t) => t.name),
          frames: timeframes.map((t) => t.name),
          stats: toStrategyPerformanceSummary(trades),
          results: Array.from(setups, ([name, group]) => ({
            name,
            average: toStrategyPerformanceSummary(group).averageRR,
            count: group.length,
          })).sort((a, b) => b.count - a.count),
        };
      })}
    />
  );
}
