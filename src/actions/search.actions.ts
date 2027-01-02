"use server";

import { prisma } from "@/server/db";
import { requireUser } from "@/server/guards";
import { utcDateToKey } from "@/lib/date";

export interface SearchResult {
  category: "Trade" | "Account" | "Entry Model";
  label: string;
  sublabel?: string;
  href: string;
}

export async function globalSearch(query: string): Promise<SearchResult[]> {
  const user = await requireUser();
  const q = query.trim();
  if (q.length === 0) return [];

  const [trades, accounts, entryModels] = await Promise.all([
    prisma.trade.findMany({
      where: { userId: user.id, assetSymbol: { contains: q, mode: "insensitive" } },
      orderBy: { tradeDate: "desc" },
      select: { id: true, tradeDate: true, assetSymbol: true, direction: true },
      take: 8,
    }),
    prisma.tradingAccount.findMany({
      where: {
        userId: user.id,
        kind: { in: ["PROP_FIRM", "PERSONAL_BROKERAGE"] },
        name: { contains: q, mode: "insensitive" },
      },
      select: { name: true },
      take: 5,
    }),
    prisma.strategyEntryModel.findMany({
      where: {
        name: { contains: q, mode: "insensitive" },
        deletedAt: null,
        strategy: { userId: user.id, deletedAt: null },
      },
      select: { name: true, strategyId: true },
      take: 5,
    }),
  ]);

  const results: SearchResult[] = [];
  for (const t of trades) {
    const dateKey = utcDateToKey(t.tradeDate);
    results.push({
      category: "Trade",
      label: `${t.assetSymbol} — ${t.direction === "LONG" ? "Long" : "Short"}`,
      sublabel: dateKey,
      href: `/journal/${dateKey}/trades/${t.id}`,
    });
  }
  for (const a of accounts) {
    results.push({ category: "Account", label: a.name, href: "/accounts" });
  }
  for (const m of entryModels) {
    results.push({
      category: "Entry Model",
      label: m.name,
      href: `/strategy-lab/${m.strategyId}`,
    });
  }

  return results;
}
