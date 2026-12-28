import { serialProp } from "./prop-transaction";
import { terms } from "@/domain/prop-firms/catalogue";
import { readiness } from "@/domain/prop-firms/journey";
import { watch } from "./prop-watch";
import { transition, resetPhaseBalance } from "./prop-firms.service";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
export const journeyInput = z.object({
  phase: z.string().min(1),
  step: z.enum([
    "review",
    "pass",
    "activate",
    "fund",
    "eligible",
    "close",
    "suspend",
    "resume",
    "fail",
  ]),
  confirm: z.literal("on"),
  mode: z.enum(["manual", "automatic"]).optional(),
  reason: z.string().trim().max(500).optional(),
  starting: z.coerce
    .number()
    .positive()
    .max(99999999999)
    .multipleOf(0.01)
    .optional(),
});
export async function journey(
  userId: string,
  accountId: string,
  data: unknown,
) {
  const f = journeyInput.parse(data);
  const report = await watch(userId, accountId);
  await serialProp(
    async (tx) => {
      const a = await tx.propFirmAccount.findFirstOrThrow({
        where: {
          userId,
          id: accountId,
          deletedAt: null,
          userPropFirm: { deletedAt: null, userId },
        },
        include: {
          specification: true,
          monitoring: true,
          stages: { orderBy: { order: "asc" } },
        },
      });
      const s = terms.parse(a.specification?.snapshot);
      const w = a.monitoring;
      if (
        !report ||
        !w ||
        w.revision !== w.evaluated ||
        (w.report as { asOf?: string })?.asOf !== report.asOf
      )
        throw Error("Account changed. Refresh before confirming.");
      const stage =
        a.stages.find((x) => x.status === "ACTIVE") ??
        a.stages.filter((x) => x.startDate).at(-1);
      if (
        !stage ||
        stage.id !== f.phase ||
        !["ACTIVE", "FUNDED", "PASSED", "SUSPENDED"].includes(a.status)
      )
        throw Error("Phase is no longer available.");
      const live = stage.status === "ACTIVE";
      const virtual = a.acquisition === "VIRTUAL";
      const funded = ["MASTER_FUNDED", "PAYOUT_ELIGIBLE"].includes(stage.type);
      const next = a.stages.find(
        (x) => x.order === stage.order + 1 && x.status === "PENDING",
      );
      const now = new Date();
      const waiting = await tx.propActivity.findFirst({
        where: { accountId, kind: "review", stageId: stage.id },
      });
      const mark = async (
        label: string,
        id = stage.id,
        key: string | null = null,
      ) => {
        await tx.propActivity.create({
          data: {
            accountId,
            actorId: userId,
            stageId: id,
            kind: f.step,
            label,
            eventKey: key,
            snapshot: JSON.parse(
              JSON.stringify({
                spec: a.specificationId,
                source: "Trader",
                mode: f.mode,
                reason: f.reason,
                phase: stage.name,
                start: stage.startingBalance,
                balance: report.balance,
                profit: report.net,
                days: report.days.filter((x) => x.active).length,
                checks: report.checks,
                asOf: report.asOf,
              }),
            ) as Prisma.InputJsonValue,
          },
        });
      };
      const status = async (value: typeof a.status) =>
        tx.propFirmAccount.update({
          where: { id: accountId },
          data: { status: value },
        });
      const invalid = () => {
        throw Error("Check the phase, confirmation and recorded results.");
      };
      if (a.status === "SUSPENDED") {
        if (f.step !== "resume") return invalid();
        await status(funded&&stage.firmConfirmedAt ? "FUNDED" : "ACTIVE");
        return mark("Account resumed");
      }
      if (!live) {
        if (stage.status!=="PASSED" || a.status !== "PASSED" || funded) return invalid();
        if (
          f.step === "activate" &&
          next &&
          s.phases[stage.order]?.name === next.name
        ) {
          const active = await tx.accountStage.update({
            where: { id: next.id, status: "PENDING" },
            data: { status: "ACTIVE", startDate: now },
          });
          await resetPhaseBalance(tx, accountId, active);
          await status("ACTIVE");
          return mark(
            next.name +
              " activated · " +
              (virtual ? "practice" : (f.mode ?? "manual")),
            active.id,
            "active:" + active.id,
          );
        }
        if (
          f.step !== "fund" ||
          next ||
          stage.order !== s.phases.length ||
          !f.starting ||
          !f.reason
        )
          return invalid();
        const active = await tx.accountStage.create({
          data: {
            accountId,
            name: "Funded",
            type: "MASTER_FUNDED",
            order: stage.order + 1,
            status: "ACTIVE",
            startingBalance: f.starting,
            startDate: now,
            firmConfirmedAt: now,
          },
        });
        await resetPhaseBalance(tx, accountId, active);
        await tx.propFirmAccount.update({
          where: { id: accountId },
          data: { status: "FUNDED" },
        });
        await tx.accountMilestone.create({
          data: {
            accountId,
            stageId: active.id,
            type: "FUNDED_ACHIEVED",
            title: "Funding confirmed by trader",
            description:
              "External confirmation reported by trader. Not independently verified.",
          },
        });
        return mark(
          "Funding reported · " + f.starting + " " + a.accountCurrency,
          active.id,
          "fund:" + accountId,
        );
      }
      if(f.step==="fund"&&funded&&!stage.firmConfirmedAt&&f.reason&&f.starting&&stage.startingBalance.eq(f.starting)){
 await tx.accountStage.update({where:{id:stage.id},data:{firmConfirmedAt:now}})
 await status("FUNDED")
 await tx.accountMilestone.create({data:{accountId,stageId:stage.id,type:"FUNDED_ACHIEVED",title:"Funding confirmed by trader"}})
 return mark("External funding reported",stage.id,"fund:"+accountId)
 }
 if (f.step === "suspend") {
        await status("SUSPENDED");
        return mark("Account suspended");
      }
      if (
        f.step === "eligible" &&
        funded &&
        (!virtual || stage.firmConfirmedAt)
      )
        return mark(
          "Payout eligibility reported by trader",
          stage.id,
          "eligible:" + stage.id,
        );
      if (f.step === "fail" || f.step === "close") {
        await transition(
          tx,
          accountId,
          {
            closeStatus: f.step === "fail" ? "FAILED" : "ABANDONED",
            finalBalance: Number(report.balance),
            completionNotes: f.reason,
          },
          true,
        );
        if (f.step === "close") await status("PASSED");
        return mark(f.step === "fail" ? "Account failed" : "Account closed");
      }
      if (
        funded ||
        !s.phases[stage.order - 1] ||
        report.open ||
        report.reconcile
      )
        return invalid();
      const ready = readiness(report, s);
      if (f.step === "review" && ready && !waiting)
        return mark(
          "Recorded objectives met · awaiting " +
            (virtual ? "practice review" : "firm confirmation"),
          stage.id,
          "review:" + stage.id,
        );
      if (
        f.step !== "pass" ||
        (virtual && (!ready || !waiting)) ||
        (!virtual && !f.reason)
      )
        return invalid();
      const label =
        stage.name +
        (virtual ? " · practice passed" : " · firm pass reported by trader");
      const result = await transition(
        tx,
        accountId,
        {
          closeStatus: "PASSED",
          finalBalance: Number(report.balance),
          completionNotes: label,
        },
        true,
      );
      if (!virtual)
        await tx.accountStage.update({
          where: { id: stage.id },
          data: { firmConfirmedAt: now },
        });
      await tx.accountMilestone.update({
        where: { id: result.milestoneId },
        data: {
          title: label,
          description:
            "Phase P&L " +
            report.net +
            " " +
            a.accountCurrency +
            " · " +
            report.days.filter((x) => x.active).length +
            " trading days",
        },
      });
      await status("PASSED");
      await mark(
        label + " · awaiting " + (next?.name ?? "external funding"),
        stage.id,
        "pass:" + stage.id,
      );
    },
    { isolationLevel: "Serializable" },
  );
}
