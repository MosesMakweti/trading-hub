import { expect, it } from "vitest";
import { prisma } from "@/server/db";
import { createTestUser, deleteTestUsers } from "@/server/testing/cleanup";
import {
  accountTrackRecords, dashboardBalances, getAccountBalance, getAccountTrackRecord,
  getOrCreatePerformanceAccount, listTradingAccounts,
} from "./accounts.service";
import { compareAnalyticsPeriods, getAnalyticsData } from "./analytics.service";

it("keeps carried balances, periods and account histories equivalent across batched reads", async () => {
  const { id: userId } = await createTestUser("batch-reads");
  try {
    const performance = await getOrCreatePerformanceAccount(userId);
    const broker = await prisma.tradingAccount.create({
      data: { userId, kind: "PERSONAL_BROKERAGE", name: "Broker", startingBalance: 500 },
    });
    for (const [index, pnl] of [10, -2, null, 5, 99].entries()) {
      const trade = await prisma.trade.create({
        data: {
          userId, tradeDate: new Date(Date.UTC(2025, 0, index + 1)), executionMinutes: 510,
          direction: "LONG", higherTimeframeBias: "BULLISH", biasConfidencePercent: 60,
          assetSymbol: "TEST", status: "CLOSED", actualRR: pnl === null ? null : pnl / 10,
        },
      });
      await prisma.tradeAccountAllocation.createMany({
        data: [broker, performance].map(({ id }) => ({
          tradeId: trade.id, tradingAccountId: id, riskInputType: "PERCENT", riskValue: 1, closingPnlNet: pnl,
        })),
      });
    }
    const current = { from: "2025-01-04", to: "2025-01-04" };
    const previous = { from: "2025-01-02", to: "2025-01-03" };
    expect(await compareAnalyticsPeriods(userId, current, previous)).toEqual([
      await getAnalyticsData(userId, current.from, current.to),
      await getAnalyticsData(userId, previous.from, previous.to),
    ]);
    const accounts = await listTradingAccounts(userId);
    expect(await accountTrackRecords(userId, accounts)).toEqual([await getAccountTrackRecord(userId, broker.id)]);
    const balances = await dashboardBalances(userId, accounts);
    expect(balances.get(broker.id)).toBe(612);
    expect(balances.get(broker.id)).toBe(await getAccountBalance(userId, broker.id));
    await expect(accountTrackRecords("someone-else", accounts)).rejects.toThrow();
    expect((await dashboardBalances("someone-else", accounts)).size).toBe(0);
  } finally {
    await deleteTestUsers(userId);
  }
});
