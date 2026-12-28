import {serialProp} from "./prop-transaction"
import { z } from "zod";
import Decimal from "decimal.js";
import { type TransactionClient as Tx } from "@/server/db";
import { terms } from "@/domain/prop-firms/catalogue";
import { openAccount } from "./prop-firms.service";
import { postLedgerEntry } from "./account-ledger.service";
const money = z.coerce
  .number()
  .finite()
  .min(-999999999999)
  .max(999999999999)
  .multipleOf(0.01);
const date = z.iso
  .date()
  .transform((v) => new Date(v))
  .refine((v) => v <= new Date(), "Future date");
const name = z.string().trim().min(1).max(100);
const notes = z.string().trim().max(1500).optional();
const optional = (value: unknown) => (value === "" ? undefined : value);
const form = z.object({
  spec: z.string(),
  name,
  start: money.positive(),
  fee: z.preprocess(optional, money.nonnegative().optional()),
  balance: z.preprocess(optional, money.optional()),
  date,
  notes,
  mode: z.enum(["VIRTUAL", "PURCHASED"]),
});
async function adjust(
  tx: Tx,
  userId: string,
  accountId: string,
  next: number,
  when: Date,
  label: string,
) {
  const last = await tx.accountLedgerEntry.findFirst({
    where: { accountId },
    orderBy: { occurredAt: "desc" },
  });
  if (!last || when < last.occurredAt || when > new Date())
    throw Error(
      "Choose a time after the latest ledger entry and no later than now.",
    );
  const previous = (
    await tx.accountLedgerEntry.aggregate({
      where: { accountId },
      _sum: { amount: true },
    })
  )._sum.amount!;
  const difference = new Decimal(next).minus(previous.toString());
  const stage = await tx.accountStage.findFirst({
    where: { accountId, status: "ACTIVE" },
  });
  await postLedgerEntry(tx, {
    accountId,
    stageId: stage?.id,
    eventType: "MANUAL_ADJUSTMENT",
    amount: difference,
    occurredAt: when,
    reason: label,
  });
  await tx.propActivity.create({
    data: {
      actorId: userId,
      accountId,
      label,
      occurredAt: when,
      previous,
      next,
      difference: difference.toString(),
    },
  });
}
export function enrol(userId: string, data: unknown) {
  const f = form.parse(data);
  return serialProp(
    async (tx) => {
      const now = new Date();
      const rev = await tx.propSpecification.findUniqueOrThrow({
        where: { id: f.spec },
        include: {
          variant: {
            include: {
              product: {
                include: {
                  market: { include: { firm: { include: { firm: true } } } },
                },
              },
            },
          },
        },
      });
      const v = rev.variant,
        m = v.product.market,
        c = m.firm,
        s = terms.parse(rev.snapshot);
      const current = await tx.propSpecification.findFirst({
        where: {
          variantId: v.id,
          verifiedAt: { lte: now },
          OR: [{ effectiveAt: null }, { effectiveAt: { lte: now } }],
        },
        orderBy: { revision: "desc" },
      });
      if (
        current?.id !== rev.id ||
        !c.checkedAt ||
        c.checkedAt > now ||
        !c.firm.isActive ||
        (v.retiredAt && v.retiredAt <= now) ||
        s.size !== v.size ||
        s.name !== v.product.name ||
        s.market !== m.market ||
        s.currency !== v.currency
      )
        throw Error("Programme changed. Refresh the briefing.");
      const where = {
        userId,
        directoryEntryId: c.firm.id,
        marketCategory: m.market,
        status: "ACTIVE" as const,
        deletedAt: null,
      };
      const firm =
        (await tx.userPropFirm.findFirst({ where })) ??
        (await tx.userPropFirm.create({
          data: { ...where, identityKind: "DIRECTORY" },
        }));
      const funded = ["Instant", "Funded"].includes(s.kind);
      const a = await openAccount(
        tx,
        userId,
        {
          userPropFirmId: firm.id,
          displayName: f.name,
          marketCategory: m.market,
          modelName: s.name,
          accountSize: s.size,
          accountCurrency: s.currency,
          purchasePrice: f.fee,
          purchaseDate: f.date,
          notes: f.notes,
          modelType: funded
            ? "INSTANT_FUNDED"
            : s.phases.length === 2
              ? "TWO_PHASE"
              : "ONE_PHASE",
          stages: s.phases.map((p, i) => ({
            name: p.name,
            type: funded ? "MASTER_FUNDED" : i===0?"PHASE_1":i===1?"PHASE_2":i===2?"PHASE_3":"CUSTOM",
          })),
        },
        { start: f.start, specificationId: rev.id, acquisition: f.mode },
      );
      await tx.propActivity.create({
        data: {
          accountId: a.id,
          actorId: userId,
          label:
            f.mode === "VIRTUAL"
              ? "Virtual account opened"
              : "External purchase reported by trader",
          next: f.start,
          occurredAt: f.date,
        },
      });
      if (f.fee != null)
        await tx.propExpense.create({
          data: {
            accountId: a.id,
            category: "Evaluation",
            date: f.date,
            currency: s.currency,
            amount: f.fee,
          },
        });
      if (f.balance != null && f.balance !== f.start)
        await adjust(tx, userId, a.id, f.balance, now, "Balance at enrolment");
      return a;
    },
    { isolationLevel: "Serializable" },
  );
}

import {
  upsertExecutionWithinTx,
  removeExecutionWithinTx,
} from "./trade-executions.service";
const mutation = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("balance"),
    next: money,
    when: z.iso.datetime(),
    notes,
    reason: notes,
  }),
  z.object({
    op: z.literal("watch"),
    warning: z.coerce.number().int().min(1).max(100),
    critical: z.coerce.number().int().min(1).max(100),
    alerts: z.enum(["on", "off"]),
    zone: z.string().trim().max(80).optional(),
    hour: z.coerce.number().int().min(0).max(23).optional(),
    version: z.enum(["", "net", "positive"]).optional(),
  }),
  z.object({ op: z.literal("rename"), name }),
  z.object({ op: z.literal("remove"), tradeId: name }),
  z.object({
    op: z.literal("assign"),
    tradeId: name,
    risk: money.positive(),
    openedAt: z.preprocess(
      optional,
      z.iso
        .datetime()
        .transform((x) => new Date(x))
        .optional(),
    ),
    closedAt: z.preprocess(
      optional,
      z.iso
        .datetime()
        .transform((x) => new Date(x))
        .optional(),
    ),
    pnl: z.preprocess(optional, money.optional()),
    notes,
  }),
  z.object({ op: z.literal("delete"), id: name }),
  z.object({
    op: z.literal("cost"),
    id: name.optional(),
    date,
    amount: money.nonnegative(),
    category: z.enum([
      "Evaluation",
      "Reset",
      "Activation",
      "Add-on",
      "Platform",
      "Other",
    ]),
    currency: z
      .string()
      .toUpperCase()
      .refine((c) => Intl.supportedValuesOf("currency").includes(c)),
    notes,
  }),
]);
export async function manage(userId: string, accountId: string, data: unknown) {
  if(data&&typeof data==="object"&&"op" in data&&data.op==="journey")return (await import("./prop-journey")).journey(userId,accountId,data)
  if(data&&typeof data==="object"&&"op" in data&&data.op==="personal"){
 const f=z.object({title:name,phase:name}).parse(data)
 await (await import("./prop-firms.service")).createAccountMilestone(userId,accountId,{stageId:f.phase,title:f.title,type:"CUSTOM",description:"Personal achievement"})
 return
 }
  const f = mutation.parse(data);
  return serialProp(
    async (tx) => {
      const a = await tx.propFirmAccount.findFirstOrThrow({
        where: {
          id: accountId,
          userId,
          userPropFirm: { userId, deletedAt: null },
        },
      });
      if(a.specificationId&&f.op==="balance"&&!["ACTIVE","FUNDED"].includes(a.status))throw Error("Activate the next phase before entering an adjustment.")
      if (a.status === "ARCHIVED" || a.status === "SUSPENDED")
        throw Error("Restore this account first.");
      const log = async (label: string) => {
        await tx.propActivity.create({
          data: { accountId, actorId: userId, label },
        });
      };
      if (f.op === "watch") {
        if (f.critical <= f.warning)
          throw Error("Critical must exceed warning.");
        if (f.zone) new Intl.DateTimeFormat("en", { timeZone: f.zone });
        if (f.zone !== undefined && f.hour !== undefined)
          await tx.propFirmAccount.update({
            where: { id: accountId, userId },
            data: {
              dailyResetTimezone: f.zone || null,
              dailyResetHour: f.hour,
            },
          });
        await tx.propWatch.update({
          where: { accountId },
          data: {
            warning: f.warning,
            critical: f.critical,
            alerts: f.alerts === "on",
            consistencyVersion: f.version || null,
            revision: { increment: 1 },
          },
        });
        return log("Monitoring preferences updated");
      }
      if (f.op === "balance")
        return adjust(
          tx,
          userId,
          accountId,
          f.next,
          new Date(f.when),
          [f.reason || "Balance update", f.notes].filter(Boolean).join(" · "),
        );
      if (f.op === "rename") {
        await tx.propFirmAccount.update({
          where: { id: accountId },
          data: { displayName: f.name },
        });
        if (a.tradingAccountId)
          await tx.tradingAccount.update({
            where: { id: a.tradingAccountId, userId },
            data: { name: f.name },
          });
        return log("Renamed to " + f.name);
      }
      if (f.op === "assign" || f.op === "remove") {
        const trade = await tx.trade.findFirstOrThrow({
          where: { id: f.tradeId, userId },
        });
        const key = { tradeId: f.tradeId, propFirmAccountId: accountId };
        const existing = await tx.tradeAccountExecution.findUnique({
          where: { tradeId_propFirmAccountId: key },
        });
        if (f.op === "remove") {
          if (!existing || existing.deletedAt || existing.userId !== userId)
            throw Error("No active assignment.");
          await removeExecutionWithinTx(tx, userId, f.tradeId, accountId);
          return log("Unassigned " + trade.assetSymbol);
        }
        if (existing && !existing.deletedAt) throw Error("Already assigned.");
        if (f.closedAt && f.pnl == null)
          throw Error("Enter settled P&L for a closed allocation.");
        if (
          (f.closedAt && f.closedAt > new Date()) ||
          (f.openedAt && f.openedAt > new Date())
        )
          throw Error("Check execution time.");
        await upsertExecutionWithinTx(tx, userId, trade.id, {
          propFirmAccountId: accountId,
          riskEntryMode: "AMOUNT",
          riskBasis: "STAGE_STARTING_BALANCE",
          riskInputValue: f.risk,
          openedAt: f.openedAt,
          closedAt: f.closedAt,
          status: f.pnl == null ? "ALLOCATED" : "CLOSED",
          grossPnl: f.pnl,
          executionNotes: f.notes,
        });
        return log("Assigned " + trade.assetSymbol);
      }
      const prior = f.id
        ? await tx.propExpense.findFirstOrThrow({
            where: { id: f.id, accountId },
          })
        : null;
      const totals = {
        purchasePrice: a.purchasePrice,
        resetFees: a.resetFees,
        activationFees: a.activationFees,
        otherCosts: a.otherCosts,
      };
      function change(category: string, currency: string, amount: Decimal) {
        if (currency !== a.accountCurrency) return;
        const key =
          category === "Evaluation"
            ? "purchasePrice"
            : category === "Reset"
              ? "resetFees"
              : category === "Activation"
                ? "activationFees"
                : "otherCosts";
        const value = new Decimal(totals[key]?.toString() ?? 0).plus(amount);
        if (value.lt(0))
          throw Error("Expense totals have changed. Review the account first.");
        totals[key] = new Decimal(value);
      }
      if (prior)
        change(
          prior.category,
          prior.currency,
          new Decimal(prior.amount.toString()).neg(),
        );
      if (f.op === "delete")
        await tx.propExpense.delete({ where: { id: f.id, accountId } });
      else {
        const row = {
          accountId,
          date: f.date,
          category: f.category,
          amount: f.amount,
          currency: f.currency,
          notes: f.notes,
        };
        if (prior)
          await tx.propExpense.update({ where: { id: prior.id }, data: row });
        else await tx.propExpense.create({ data: row });
        change(f.category, f.currency, new Decimal(f.amount));
      }
      await tx.propFirmAccount.update({
        where: { id: accountId },
        data: totals,
      });
      if (a.tradingAccountId)
        await tx.tradingAccount.update({
          where: { id: a.tradingAccountId, userId },
          data: { purchaseCost: totals.purchasePrice },
        });
      const item = f.op === "delete" ? prior! : f;
      await log(
        (f.op === "delete" ? "Removed" : prior ? "Edited" : "Added") +
          " · " +
          item.category +
          " " +
          item.amount +
          " " +
          item.currency,
      );
    },
    { isolationLevel: "Serializable" },
  );
}
