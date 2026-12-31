import { it, expect } from "vitest";
import { prisma } from "@/server/db";
import { saveParticipation } from "./participation";
import { enrol } from "./prop-management";
import { savePartialExitCommand } from "./trade-partial-exit.service";
import { archiveTrade } from "./trades.service";
import { watch } from "./prop-watch";

it("settles independent results, rolls back conflicts, reverses and restores the same execution", async () => {
  const { id: userId } = await prisma.user.create({
    data: { email: crypto.randomUUID() + "@example.com" },
  });
  try {
    const open = async (name: string) => {
      const a = await enrol(userId, {
        name,
        mode: "VIRTUAL",
        start: 6000,
        balance: 6000,
        spec: "fundednext:CFD:Stellar 2-Step:6000:USD:1",
        date: "2025-01-01",
      });
      const stage = await prisma.accountStage.findFirstOrThrow({
        where: { accountId: a.id, status: "ACTIVE" },
      });
      return { account: a.id, stage: stage.id, id: null, previous: null };
    };
    const a = await open("Alpha"),
      b = await open("Beta");
    const trade = await prisma.trade.create({
      data: {
        userId,
        tradeDate: new Date("2025-02-01"),
        executionMinutes: 5,
        direction: "LONG",
        higherTimeframeBias: "BULLISH",
        biasConfidencePercent: 80,
        actualEntry: 2000,
        assetSymbol: "XAUUSD",
      },
    });
    const tradeId = trade.id;
    const key = crypto.randomUUID();
    const submit = () => savePartialExitCommand(userId, tradeId, {
      exitOrder: 1,
      exitPrice: 2010,
      percentClosed: 100,
      exitedAt: new Date("2025-02-01T12:00:00Z"),
    }, key);
    const original = await submit();
    const save = (rows: unknown) => saveParticipation(userId, tradeId, rows);
    const results = () =>
      Promise.all(
        [a, b].map(async (x) => (await watch(userId, x.account))?.balance),
      );
    await expect(
      save([a, a].map((x) => ({ ...x, amount: "1" }))),
    ).rejects.toThrow("Duplicate");
    const first = [
      { ...a, amount: "+150.00" },
      { ...b, amount: "-50" },
    ];
    await expect(
      save([first[0], { ...first[1], stage: "invalid" }]),
    ).rejects.toThrow();
    expect(await results()).toEqual(["6000.00", "6000.00"]);
    await expect(save([{ ...first[0], amount: "1.234" }])).rejects.toThrow();
    await expect(
      saveParticipation("other-user", tradeId, first),
    ).rejects.toThrow();
    await save(first);
    expect(await submit()).toEqual(original);
    expect(await prisma.tradeActualPartialExit.count({ where: { tradeId } })).toBe(1);
    expect(await results()).toEqual(["6150.00", "5950.00"]);
    const rows = await prisma.tradeAccountExecution.findMany({
      where: { tradeId },
    });
    expect(rows).toHaveLength(2);
    const id = (account: string) =>
      rows.find((r) => r.propFirmAccountId === account)!.id;
    const change = {
      ...a,
      id: id(a.account),
      amount: "0.23",
      previous: "150.00",
    };
    // Emulate an older allocation with a stored fee and frozen risk basis.
    await prisma.tradeAccountExecution.update({
      where: { id: change.id },
      data: {
        commission: 2,
        grossPnl: 152,
        riskInputValue: 10,
        plannedRiskAmount: 10,
        executionNotes: "Preserve",
      },
    });
    await save([change]);
    const edited = await prisma.tradeAccountExecution.findUniqueOrThrow({
      where: { id: change.id },
    });
    expect(edited.grossPnl?.toFixed(2)).toBe("2.23");
    expect(edited.actualR?.toFixed(4)).toBe("0.0230");
    expect(edited.executionNotes).toBe("Preserve");
    expect(
      await prisma.accountLedgerEntry.count({
        where: { sourceType: "TRADE_EXECUTION", sourceId: change.id },
      }),
    ).toBe(1);
    await expect(save([change])).rejects.toThrow("changed");
    expect(await results()).toEqual(["6000.23", "5950.00"]);
    await save([{ ...b, id: id(b.account), amount: null, previous: "-50.00" }]);
    expect(await results()).toEqual(["6000.23", "6000.00"]);
    expect(await prisma.trade.count({ where: { userId } })).toBe(1);
    await save([first[1]]);
    expect(
      (
        await prisma.tradeAccountExecution.findFirstOrThrow({
          where: { tradeId, propFirmAccountId: b.account },
        })
      ).id,
    ).toBe(id(b.account));
    await archiveTrade(userId, tradeId);
    expect(await results()).toEqual(["6000.00", "6000.00"]);
  } finally {
    await prisma.user.delete({ where: { id: userId } });
  }
}, 30000);
