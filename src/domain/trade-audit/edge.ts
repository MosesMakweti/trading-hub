import {
  winRate,
  expectancy,
  profitFactor,
} from "@/domain/performance/metrics";
import { maxDrawdown } from "@/domain/performance/pnl-stats";
import type { AuditTradeDTO } from "@/types/trade-audit";

type RecordRow = Pick<
  AuditTradeDTO,
  "dateKey" | "assetSymbol" | "entryTime" | "realizedR" | "outcome"
>;
export function settledRows<T extends RecordRow>(rows: T[]) {
  return rows
    .filter(
      (t): t is T & { realizedR: number } =>
        t.realizedR != null && ["WIN", "LOSS", "BREAKEVEN"].includes(t.outcome),
    )
    .sort(
      (a, b) =>
        a.dateKey.localeCompare(b.dateKey) ||
        (a.entryTime ?? "99").localeCompare(b.entryTime ?? "99"),
    );
}
export function edgeStats(rows: RecordRow[]) {
  const inputs = settledRows(rows).map((t) => ({
    dateKey: t.dateKey,
    assetSymbol: t.assetSymbol,
    actualRR: t.realizedR,
  }));
  const curve = [0];
  for (const t of inputs) curve.push(curve[curve.length - 1] + t.actualRR);
  return {
    count: inputs.length,
    rate: winRate(inputs),
    mean: expectancy(inputs),
    factor: profitFactor(inputs),
    drawdown: inputs.length ? maxDrawdown(curve).amount : null,
    net: inputs.length ? curve[curve.length - 1] : null,
  };
}
