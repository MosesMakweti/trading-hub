import { z } from "zod";
import Decimal from "decimal.js";
import { serialProp } from "./prop-transaction";
import { computeActualR, computeNetPnl } from "@/domain/prop-firms/risk";
import {
  removeExecutionWithinTx,
  postExecutionResult,
} from "./trade-executions.service";

const money = z
  .string()
  .regex(
    /^[+-]?\d{1,12}(?:\.\d{1,2})?$/,
    "Enter an amount with up to two decimal places.",
  );
const changes = z
  .array(
    z.object({
      account: z.string().min(1),
      stage: z.string(),
      id: z.string().nullable(),
      previous: money.nullable(),
      amount: money.nullable(),
    }),
  )
  .min(1);

export async function saveParticipation(
  userId: string,
  tradeId: string,
  input: unknown,
) {
  const rows = changes.parse(input);
  if (new Set(rows.map((x) => x.account)).size !== rows.length)
    throw Error("Duplicate account.");
  return serialProp(async (tx) => {
    const trade = await tx.trade.findFirstOrThrow({
      where: { id: tradeId, userId, backtestRunId: null, deletedAt: null },
      select: {
        closedAt: true,
        assetSymbol: true,
        actualPartialExits: {
          where: { accountExecutionId: null },
          orderBy: { exitedAt: "desc" },
          take: 1,
          select: { exitedAt: true },
        },
      },
    });
    for (const row of rows.sort((a, b) => a.account.localeCompare(b.account))) {
      const account = await tx.propFirmAccount.findFirstOrThrow({
        where: {
          id: row.account,
          userId,
          userPropFirm: { userId, deletedAt: null },
        },
        include: {
          stages: {
            where: { status: "ACTIVE" },
            orderBy: { order: "desc" },
            take: 1,
          },
        },
      });
      const old = await tx.tradeAccountExecution.findUnique({
        where: {
          tradeId_propFirmAccountId: { tradeId, propFirmAccountId: account.id },
        },
      });
      const current = old && !old.deletedAt ? old : null;
      const stage = account.stages[0];
      if (
        (current?.id ?? null) !== row.id ||
        (current?.netPnl?.toFixed(2) ?? null) !== row.previous ||
        (current && current.userId !== userId)
      )
        throw Error("Participation changed. Reload before saving.");
      if (
        !stage ||
        stage.id !== row.stage ||
        (current && current.accountStageId !== stage.id) ||
        !["ACTIVE", "FUNDED"].includes(account.status)
      )
        throw Error("This account phase is no longer active.");
      if (row.amount === null) {
        if (!current) throw Error("Missing participation.");
        await removeExecutionWithinTx(tx, userId, tradeId, account.id);
        continue;
      }
      const net = new Decimal(row.amount);
      const closedAt =
        current?.closedAt ??
        trade.actualPartialExits[0]?.exitedAt ??
        trade.closedAt ??
        new Date();
      if (
        closedAt > new Date() ||
        (stage.startDate && closedAt < stage.startDate) ||
        (current?.openedAt && closedAt < current.openedAt)
      )
        throw Error(
          "Check the exit date against the account phase and opening time.",
        );
      // Preserve historical fee detail. This editor takes the final net figure.
      const fees = computeNetPnl(
        0,
        current?.commission?.toString() ?? null,
        current?.swapFinancing?.toString() ?? null,
        current?.otherFees?.toString() ?? null,
      )!;
      const result = {
        netPnl: net.toFixed(2),
        grossPnl: net.minus(fees).toFixed(2),
        actualR:
          computeActualR(
            net,
            current?.plannedRiskAmount.toString() ?? 0,
          )?.toString() ?? null,
        isPnlEstimated: false,
        status: "CLOSED" as const,
        closedAt,
        openedAt: current?.openedAt ?? closedAt,
      };
      // No planned risk is supplied for a retrospective result. Zero risk leaves R unavailable.
      const initial = {
        ...result,
        userId,
        tradeId,
        propFirmAccountId: account.id,
        accountStageId: stage.id,
        riskEntryMode: "AMOUNT" as const,
        riskBasis: "STAGE_STARTING_BALANCE" as const,
        riskInputValue: 0,
        plannedRiskAmount: 0,
        riskBaseSnapshot: stage.startingBalance,
        deletedAt: null,
      };
      const saved = old
        ? await tx.tradeAccountExecution.update({
            where: { id: old.id },
            data: current
              ? result
              : {
                  ...initial,
                  commission: null,
                  swapFinancing: null,
                  otherFees: null,
                  actualEntry: null,
                  actualExit: null,
                  actualLotSize: null,
                  actualContractQty: null,
                  executionNotes: null,
                  plannedPositionSize: null,
                  plannedR: null,
                },
          })
        : await tx.tradeAccountExecution.create({ data: initial });
      await postExecutionResult(tx, saved, net);
      await tx.propActivity.create({
        data: {
          accountId: account.id,
          actorId: userId,
          stageId: stage.id,
          kind: "participation",
          label:
            trade.assetSymbol +
            " · " +
            (current ? "Updated" : "Recorded") +
            " trade P&L " +
            net.toFixed(2) +
            " " +
            account.accountCurrency,
          snapshot: {
            tradeId,
            executionId: saved.id,
            previous: row.previous,
            net: result.netPnl,
          },
        },
      });
    }
  });
}
