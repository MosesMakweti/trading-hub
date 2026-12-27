import { prisma } from "@/server/db";
import { dateKeyToUtcDate, utcDateToKey } from "@/lib/date";

// Only read live records. Do not initialize a default account or a trading day.
export async function getRailSummary(userId: string, date: string, strategyId?: string) {
  const live = { userId, backtestRunId: null, deletedAt: null };
  const today = dateKeyToUtcDate(date);
  const select = {
    id: true,
    assetSymbol: true,
    direction: true,
    tradeDate: true,
    executionMinutes: true,
    status: true,
  } as const;
  const orderBy = [{ tradeDate: "desc" as const }, { executionMinutes: "desc" as const }, { id: "desc" as const }];
  const [accounts, firms, plan, recent, pending, counts, activity] = await Promise.all([
    prisma.tradingAccount.findMany({
      where: { userId, status: "ACTIVE", deletedAt: null, kind: { not: "PERFORMANCE" }, propFirmAccount: null },
      select: { id: true, name: true, kind: true },
      orderBy: { name: "asc" },
    }),
    prisma.propFirmAccount.findMany({
      where: { userId, status: { in: ["ACTIVE", "FUNDED"] }, archivedAt: null, deletedAt: null },
      select: { id: true, displayName: true, userPropFirmId: true },
      orderBy: { displayName: "asc" },
    }),
    prisma.dailyAssetAnalysis.findFirst({
      where: {
        userId,
        deletedAt: null,
        activeStrategy: { userId, deletedAt: null },
        tradingDay: { userId, date: today, backtestRunId: null },
      },
      orderBy: { updatedAt: "desc" },
      select: { assetSymbol: true, activeStrategyId: true },
    }),
    prisma.trade.findMany({ where: live, orderBy, take: 5, select }),
    prisma.trade.findFirst({ where: { ...live, status: "CLOSED" }, orderBy, select }),
    prisma.trade.groupBy({ by: ["status"], where: live, _count: { _all: true }, _avg: { actualRR: true } }),
    prisma.trade.count({ where: { ...live, tradeDate: today } }),
  ]);
  const focused = strategyId ?? plan?.activeStrategyId;
  const strategy = await prisma.strategy.findFirst({
    where: { userId, deletedAt: null, ...(focused ? { id: focused } : { status: "LIVE" }) },
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    select: {
      id: true,
      name: true,
      status: true,
      version: true,
      frameworkSteps: { where: { deletedAt: null }, orderBy: { sortOrder: "asc" }, select: { title: true } },
    },
  });
  const tests = strategy
    ? await Promise.all([
        prisma.simAccount.groupBy({
          by: ["status"],
          where: { userId, strategyId: strategy.id, archivedAt: null },
          _count: { _all: true },
        }),
        prisma.backtestRun.groupBy({
          by: ["status"],
          where: { userId, strategyId: strategy.id, archivedAt: null },
          _count: { _all: true },
        }),
      ])
    : null;
  function record(t: (typeof recent)[number]) {
    const day = utcDateToKey(t.tradeDate);
    return { ...t, tradeDate: day, href: `/journal/${day}/trades/${t.id}` };
  }
  const closed = counts.find((c) => c.status === "CLOSED");
  const reviewed = counts.find((c) => c.status === "REVIEWED");
  return {
    accounts: [
      ...accounts.map((a) => ({
        name: a.name,
        id: a.id,
        href: "/accounts",
        type: a.kind === "PROP_FIRM" ? "Prop firm" : "Brokerage",
      })),
      ...firms.map((a) => ({
        name: a.displayName,
        id: a.id,
        href: `/prop-firms/${a.userPropFirmId}/accounts/${a.id}`,
        type: "Prop firm",
      })),
    ],
    planAsset: strategyId ? null : (plan?.assetSymbol ?? null),
    strategy,
    tests: tests?.flat().map((t) => ({ status: t.status, count: t._count._all })) ?? [],
    recent: recent.map(record),
    pending: pending ? record(pending) : null,
    activity,
    open: counts.find((c) => c.status === "OPEN")?._count._all ?? 0,
    pendingCount: closed?._count._all ?? 0,
    reviewedCount: reviewed?._count._all ?? 0,
    reviewedR: reviewed?._avg.actualRR?.toNumber() ?? null,
  };
}
