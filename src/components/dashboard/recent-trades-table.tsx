import Link from "next/link";
import { Image as ImageIcon, ListChecks } from "lucide-react";

import { STATE_LABEL, type TradeDisplayState } from "@/domain/trades/trade-lifecycle";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { GRADE_VARIANT } from "@/lib/grade-variant";
import { minutesToTimeString, utcDateToKey } from "@/lib/date";
import { parseSymbol, formatTargetPrice } from "@/domain/trade-plan/instrument-catalog";
import type { TradeWithWorkspaceRelations } from "@/server/services/trades.service";
import { InstrumentGlyph } from "@/components/brand/instrument-glyph";

function signedR(n: number) {
  return `${n >= 0 ? "+" : ""}${n.toFixed(2)}R`;
}

export function RecentTradesTable({
  trades,
  states,
}: {
  trades: TradeWithWorkspaceRelations[];
  states: Record<string, TradeDisplayState>;
}) {
  if (trades.length === 0) {
    return (
      <EmptyState
        icon={ListChecks}
        title="No trades yet"
        description="Log your first trade from the Journal to see it here."
      />
    );
  }

  const rows = trades.map((t) => {
    const date = utcDateToKey(t.tradeDate);
    const href = `/journal/${date}/trades/${t.id}`;
    const precision = parseSymbol(t.assetSymbol).spec?.decimalPrecision ?? null;
    const pnl = t.allocations.find((a) => a.tradingAccount.kind === "PERFORMANCE")?.closingPnlNet?.toNumber();
    const r = t.actualRR?.toNumber();
    const symbol = (
      <span className="trade-symbol">
        <InstrumentGlyph symbol={t.assetSymbol} size="sm" />
        {t.assetSymbol}
        <Badge variant={t.direction === "LONG" ? "success" : "danger"}>
          {t.direction === "LONG" ? "Long" : "Short"}
        </Badge>
      </span>
    );
    const time = date + " · " + minutesToTimeString(t.executionMinutes);
    const status = (
      <span className="trade-status" data-pending={states[t.id] === "REVIEW_NEEDED"}>
        {STATE_LABEL[states[t.id]]}
      </span>
    );
    const account = t.allocations.map((a) => a.tradingAccount.name).join(" · ") || "Unallocated";
    const result = (
      <span className="trade-result">
        {r == null ? "No R" : <b data-sign={Math.sign(r)}>{signedR(r)}</b>}
        {pnl == null ? (
          <small>No settlement</small>
        ) : (
          <span data-sign={Math.sign(pnl)} className="money">
            {pnl.toLocaleString("en-US", { style: "currency", currency: "USD", signDisplay: "exceptZero" })}
          </span>
        )}
      </span>
    );
    return { t, href, precision, symbol, time, status, account, result };
  });
  return (
    <>
      <div className="trade-cards">
        {rows.slice(0, 4).map(({ t, href, symbol, time, status, account, result }) => (
          <Link href={href} key={t.id}>
            {symbol}
            {result}
            <small>{time}</small>
            <small>{account}</small>
            {status}
          </Link>
        ))}
        <Link className="trade-history" href="/trades-album">
          View all trades →
        </Link>
      </div>
      <div className="trade-grid overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              {["Trade", "Plan", "Result", "Adherence", "Chart", "Allocation", "Review"].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ t, href, symbol, time, result, precision, account, status }) => (
              <tr key={t.id}>
                <td>
                  <Link href={href}>
                    {symbol}
                    <small>{time}</small>
                  </Link>
                </td>
                <td>
                  {t.plannedTargets.length
                    ? t.plannedTargets.map((pt) => (
                        <span className="block whitespace-nowrap" key={pt.targetOrder}>
                          {pt.label} {formatTargetPrice(pt.targetPrice.toNumber(), precision)}
                        </span>
                      ))
                    : "No targets"}
                </td>
                <td>{result}</td>
                <td>{t.tradeQualityPercent == null ? "Unscored" : t.tradeQualityPercent + "%"}</td>
                <td>{t.planScreenshot ? <ImageIcon size={16} aria-label="Has plan screenshot" /> : "None"}</td>
                <td>
                  {account}{" "}
                  {t.psychology && <Badge variant={GRADE_VARIANT[t.psychology.grade]}>{t.psychology.grade}</Badge>}
                </td>
                <td>
                  <Link href={href}>{status}</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
