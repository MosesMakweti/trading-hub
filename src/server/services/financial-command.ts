import { randomInt } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { z } from "zod";

import { hashRequestBody } from "@/server/api-idempotency";
import { prisma, type TransactionClient } from "@/server/db";

/** Callers allocate a UUID once per instruction, before transport, and retain
 * it through ambiguous outcomes. The receipt never contains the request. */
export async function financialCommand<T>(
  userId: string,
  tradeId: string,
  key: string,
  operation: "close" | "correct" | "partial-save" | "partial-delete",
  payload: unknown,
  write: (tx: TransactionClient) => Promise<T>,
): Promise<T> {
  const commandId = z.string().uuid().parse(key).toLowerCase();
  // Serialize dates and decimals before sorting keys.
  const requestHash = hashRequestBody(JSON.parse(JSON.stringify({ tradeId, operation, payload })));
  for (let attempt = 0; ; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        // READ COMMITTED gives the waiter a fresh snapshot after the lock.
        // The composite PK also prevents a second commit if a writer races.
        const lock = `financial:${userId}:${commandId}`;
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${lock}, 0))`;
        const prior = await tx.financialCommand.findUnique({ where: { userId_commandId: { userId, commandId } } });
        if (prior) {
          const owned = await tx.trade.findFirst({ where: { id: tradeId, userId }, select: { id: true } });
          if (!owned) throw new Error("Trade not found.");
          if (prior.tradeId !== tradeId || prior.requestHash !== requestHash) {
            throw new Error("Financial command already used with different details. Refresh and check the original operation.");
          }
          return prior.outcome as T;
        }
        const result = await write(tx);
        await tx.financialCommand.create({
          data: { userId, commandId, tradeId, requestHash, outcome: JSON.parse(JSON.stringify(result)) },
        });
        return result;
      }, { isolationLevel: "ReadCommitted" });
    } catch (error) {
      // Retry only confirmed transaction aborts. Lost acknowledgements are
      // recovered by submitting the original instruction and UUID again.
      if (attempt >= 2 || (error as { code?: string })?.code !== "P2034") throw error;
      await delay(randomInt(10, 50) * (attempt + 1));
    }
  }
}
