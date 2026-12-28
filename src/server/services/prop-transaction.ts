import { prisma, type TransactionClient } from "@/server/db";
// Retry only an aborted serializable transaction. Never retry network/unknown commit errors.
export async function serialProp<T>(
  run: (tx: TransactionClient) => Promise<T>,
  options: { isolationLevel: "Serializable" } = {
    isolationLevel: "Serializable",
  },
) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await prisma.$transaction(run, options);
    } catch (error) {
      if (
        attempt >= 6 ||
        !error ||
        typeof error !== "object" ||
        !("code" in error) ||
        error.code !== "P2034"
      )
        throw error;
      await new Promise((res) =>
        setTimeout(
          res,
          Math.min(1500, 80 * 2 ** attempt) + Math.random() * 150,
        ),
      );
    }
  }
}
