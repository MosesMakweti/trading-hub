import { it, expect } from "vitest";
import { prisma } from "@/server/db";
import { journey } from "./prop-journey";
import { watch } from "./prop-watch";
import { enrol, manage } from "./prop-management";
import { createPayout, updatePayout } from "./prop-firms.service";
import { readiness } from "@/domain/prop-firms/journey";
import { terms } from "@/domain/prop-firms/catalogue";
it.each([
  ["fundednext:CFD:Stellar 2-Step:6000:USD:1", 6000, 2],
  ["topstep:FUTURES:Trading Combine:100000:USD:2", 100000, 1],
] as const)(
  "replays %s to payout without auto-promotion",
  async (spec, start, count) => {
    const { id: u } = await prisma.user.create({
      data: { email: crypto.randomUUID() + "@example.com" },
    });
    try {
      const data = {
        name: "Journey",
        mode: "VIRTUAL",
        start,
        fee: 55,
        balance: start,
        spec,
        date: "2025-01-01",
      };
      const a = await enrol(u, data);
      const state = () =>
        prisma.propFirmAccount.findUniqueOrThrow({
          where: { id: a.id },
          include: {
            specification: true,
            stages: { orderBy: { order: "asc" } },
            milestones: true,
          },
        });
      const saved = await state();
      await manage(u, a.id, {
        op: "watch",
        warning: 60,
        critical: 85,
        zone: "Europe/Athens",
        hour: 0,
        alerts: "on",
      });
      await expect(
        createPayout(u, a.id, { grossPayout: 10 }),
      ).rejects.toThrow();
      for (let i = 0; i < count; i++) {
        const stage = (await state()).stages[i];
        // Simulate the elapsed trading sessions after activation.
        if (i) await prisma.accountStage.update({where:{id:stage.id},data:{startDate:new Date("2025-03-01")}});
        const act = (step: string) =>
          journey(u, a.id, {
            step,
            phase: stage.id,
            confirm: "on",
            reason: "Confirmed in test",
            starting: start,
          });
        await expect(act("pass")).rejects.toThrow();
        for (let k = 0; k < 5; k++) {
          const at = new Date(Date.UTC(2025, i + 1, 1 + k, 10));
          const t = await prisma.trade.create({
            data: {
              userId: u,
              tradeDate: at,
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
          if (i && !k) await expect(manage(u,a.id,{
            op:"assign", tradeId:t.id, risk:"20", pnl:"10",
            openedAt:"2025-02-01T10:00:00Z", closedAt:"2025-02-01T11:00:00Z"
          })).rejects.toThrow("predates");
          await manage(u, a.id, {
            op: "assign",
            tradeId: t.id,
            risk: "20",
            pnl: String(start / 50),
            openedAt: at.toISOString(),
            closedAt: new Date(+at + 60000).toISOString(),
          });
        }
        const report = await watch(u, a.id);
        expect(
          readiness(report, terms.parse(saved.specification!.snapshot)),
          JSON.stringify(report?.checks),
        ).toBe(true);
        expect((await state()).status).toBe("ACTIVE");
        await act("review");
        await act("pass");
        expect((await state()).status).toBe("PASSED");
        await expect(act("pass")).rejects.toThrow();
        await act(i === count - 1 ? "fund" : "activate");
        expect((await watch(u, a.id))?.balance).toBe(start.toFixed(2));
      }
      const funded = await state();
      expect(funded.status).toBe("FUNDED");
      expect(funded.specificationId).toBe(saved.specificationId);
      expect(
        funded.milestones.filter((m) => m.type === "PHASE_PASSED"),
      ).toHaveLength(count);
      const input = {
        grossPayout: 200,
        requestKey: crypto.randomUUID(),
        requestedDate: new Date("2026-01-01"),
      };
      const payout = await createPayout(u, a.id, input);
      await expect(createPayout(u, a.id, input)).rejects.toThrow();
      await updatePayout(u, payout.id, { status: "APPROVED" });
      await updatePayout(u, payout.id, { status: "PROCESSING" });
      await updatePayout(u, payout.id, { status: "PAID", netReceived: 150 });
      expect((await watch(u, a.id))?.balance).toBe((start - 150).toFixed(2));
      expect(
        (await state()).milestones.filter((x) => x.type === "PAYOUT_RECEIVED"),
      ).toHaveLength(1);
      await expect(
        updatePayout(u, payout.id, { status: "REQUESTED" }),
      ).rejects.toThrow();
      const b = await enrol(u, data);
      const phase = (
        await prisma.accountStage.findFirstOrThrow({
          where: { accountId: b.id, status: "ACTIVE" },
        })
      ).id;
      for (const step of ["suspend", "resume", "fail"])
        await journey(u, b.id, { step, phase, confirm: "on" });
      expect(
        (
          await prisma.propFirmAccount.findUniqueOrThrow({
            where: { id: b.id },
          })
        ).status,
      ).toBe("FAILED");
    } finally {
      await prisma.user.delete({ where: { id: u } });
    }
  },
  45000,
);
