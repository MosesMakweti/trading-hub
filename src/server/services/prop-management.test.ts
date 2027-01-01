import { archiveTrade } from "./trades.service";
import { watch } from "./prop-watch";
import { it, expect } from "vitest";
import { prisma } from "@/server/db";
import { enrol, manage } from "./prop-management";
import { getLedgerDerivedBalance } from "./account-ledger.service";
it("pins catalogue accounts, isolates owners, preserves adjustments and canonical trades", async () => {
  const { id: u } = await prisma.user.create({
    data: { email: crypto.randomUUID() + "@example.com" },
  });
  try {
    const f = {
      name: "Eval",
      mode: "VIRTUAL",
      start: "6000",
      fee: "59.99",
      balance: "6100",
      spec: "fundednext:CFD:Stellar 2-Step:6000:USD:1",
      date: "2025-01-01",
    };
    await expect(enrol(u, { ...f, spec: "bogus" })).rejects.toThrow();
    const a = await enrol(u, { ...f, price: 0, accountSize: 123 });
    const b = await enrol(u, { ...f, name: "Purchased", mode: "PURCHASED" });
    expect(a.userPropFirmId).toBe(b.userPropFirmId);
    const combine = {
      ...f,
      name: "Combine",
      spec: "topstep:FUTURES:Trading Combine:100000:USD:2",
      start: 100000,
      balance: 100000,
    };
    await expect(enrol(u, {
      ...combine, spec: "topstep:FUTURES:Trading Combine:100000:USD:1",
    })).rejects.toThrow("Programme changed. Refresh the briefing.");
    const other = await enrol(u, combine);
    expect(other.specificationId).toBe(combine.spec);
    expect(other.userPropFirmId).not.toBe(a.userPropFirmId);
    await manage(u, other.id, { op: "rename", name: "Combine 2" });
    expect(
      (
        await prisma.tradingAccount.findUniqueOrThrow({
          where: { id: other.tradingAccountId! },
        })
      ).name,
    ).toBe("Combine 2");
    expect(a.accountSize.toNumber()).toBe(6000);
    expect(a.specificationId).toBe(f.spec);
    expect(
      await prisma.accountStage.count({ where: { accountId: a.id } }),
    ).toBe(2);
    const balance = async () =>
      (await getLedgerDerivedBalance(u, a.id))?.toNumber();
    expect(await balance()).toBe(6100);
    const update = {
      op: "balance",
      when: new Date().toISOString(),
      next: 6600,
    };
    await expect(manage("other", a.id, update)).rejects.toThrow();
    await manage(u, a.id, update);
    const event = await prisma.propActivity.findFirstOrThrow({
      where: { accountId: a.id, next: 6600 },
    });
    expect(event.difference?.toNumber()).toBe(500);
    await expect(
      prisma.propActivity.update({
        where: { id: event.id },
        data: { label: "tampered" },
      }),
    ).rejects.toThrow();
    const fee = await prisma.propExpense.findFirstOrThrow({
      where: { accountId: a.id },
    });
    await expect(
      manage(u, b.id, { op: "delete", id: fee.id }),
    ).rejects.toThrow();
    await manage(u, a.id, {
      op: "cost",
      category: "Platform",
      amount: 5,
      date: f.date,
      currency: "EUR",
    });
    await manage(u, a.id, {
      op: "cost",
      category: "Evaluation",
      amount: 55,
      date: f.date,
      currency: "USD",
      id: fee.id,
    });
    await manage(u, a.id, { op: "delete", id: fee.id });
    expect(await balance()).toBe(6600);
    const t = await prisma.trade.create({
      data: {
        userId: u,
        tradeDate: new Date(),
        executionMinutes: 5,
        direction: "LONG",
        higherTimeframeBias: "BULLISH",
        biasConfidencePercent: 80,
        expectedRR: 3,
        assetSymbol: "XAUUSD",
        plannedEntry: "2000",
        plannedStopLoss: "1990",
        plannedTarget: "2030",
      },
    });
    const assignment = { op: "assign", tradeId: t.id, risk: "20", pnl: "30" };
    await manage(u, a.id, assignment);
    expect(await balance()).toBe(6630);
    const report = await watch(u, a.id);
    expect(report?.balance).toBe("6630.00");
    expect(report?.net).toBe("30.00");
    expect(await watch(u, a.id)).toEqual(report);
    await expect(watch("other", a.id)).rejects.toThrow();
    await expect(manage(u, a.id, assignment)).rejects.toThrow();
    await manage(u, a.id, { op: "remove", tradeId: t.id });
    expect((await watch(u, a.id))?.net).toBe("0.00");
    expect(await balance()).toBe(6600);
    await manage(u, a.id, assignment);
    expect(await balance()).toBe(6630);
    expect(await prisma.trade.count({ where: { userId: u } })).toBe(1);
    await manage(u, a.id, {
      op: "watch",
      warning: 60,
      critical: 85,
      zone: "Europe/Athens",
      hour: 0,
      alerts: "off",
    });
    const both = await Promise.all([watch(u, a.id), watch(u, a.id)]);
    expect(both[0]).toMatchObject({ alerts: false, warning: 60, critical: 85 });
    const rev = await prisma.propWatch.findUniqueOrThrow({
      where: { accountId: a.id },
    });
    expect(
      await prisma.propWatchEvent.count({
        where: { accountId: a.id, revision: rev.revision, kind: "evaluation" },
      }),
    ).toBe(1);
    await manage(u, a.id, { op: "remove", tradeId: t.id });
    await manage(u, b.id, {
      ...assignment,
      openedAt: "2025-01-02T04:00:00Z",
      closedAt: "2025-01-03T08:30:00Z",
    });
    expect((await watch(u, b.id))?.trades[0].at).toBe(
      "2025-01-03T08:30:00.000Z",
    );
    expect((await watch(u, a.id))?.net).toBe("0.00");
    await archiveTrade(u, t.id);
    expect((await watch(u, b.id))?.net).toBe("0.00");
    expect(await balance()).toBe(6600);
    expect((await watch(u, a.id))?.net).toBe("0.00");
  } finally {
    await prisma.user.delete({ where: { id: u } });
  }
}, 30000);
