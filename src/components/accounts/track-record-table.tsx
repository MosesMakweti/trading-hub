import { InstrumentLabel } from "@/components/brand/instrument-glyph";
import { cn } from "@/lib/utils";
import { formatDateKeyLong } from "@/lib/date";
import type { AccountTrackRecordEntryDTO } from "@/types/accounts";

import Link from "next/link";
import { money } from "./money";
export function TrackRecordTable({
  entries,
  limit,
  code,
}: {
  entries: AccountTrackRecordEntryDTO[];
  limit?: number;
  code?: string;
}) {
  const currency = (n: number) => money(n, code);
  const shown = limit
    ? entries.slice(-limit).reverse()
    : [...entries].reverse();

  if (shown.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">No trades recorded yet.</p>
    );
  }

  return (
    <div className="overflow-x-auto growth-record">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-border text-left text-muted-foreground">
            <th className="py-1.5 pr-3 font-normal">Date</th>
            <th className="py-1.5 pr-3 font-normal">Asset</th>
            <th className="py-1.5 pr-3 font-normal">Dir</th>
            <th className="py-1.5 pr-3 text-right font-normal">Risk</th>
            <th className="py-1.5 pr-3 text-right font-normal">PnL</th>
            <th className="py-1.5 text-right font-normal">Balance</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((e) => (
            <tr
              key={e.tradeId}
              className="border-b border-border/50 transition-colors last:border-0 hover:bg-accent/50"
            >
              <td className="py-1.5 pr-3 whitespace-nowrap text-muted-foreground">
                {formatDateKeyLong(e.dateKey).replace(/^\w+, /, "")}
              </td>
              <td className="py-1.5 pr-3 font-medium">
                <Link
                  className="underline"
                  href={`/journal/${e.dateKey}/trades/${e.tradeId}`}
                >
                  <InstrumentLabel symbol={e.assetSymbol} />
                </Link>
              </td>
              <td className="py-1.5 pr-3">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      e.direction === "LONG" ? "bg-success" : "bg-danger",
                    )}
                    aria-hidden
                  />
                  {e.direction === "LONG" ? "Long" : "Short"}
                </span>
              </td>
              <td className="py-1.5 pr-3 text-right text-muted-foreground tabular-nums">
                {e.riskInputType === "PERCENT"
                  ? e.riskValue + "%"
                  : currency(e.riskValue)}
              </td>
              <td
                className={cn(
                  "py-1.5 pr-3 text-right tabular-nums",
                  e.pnl == null
                    ? "text-muted-foreground"
                    : e.pnl >= 0
                      ? "text-success"
                      : "text-danger",
                )}
              >
                {e.pnl == null
                  ? "Pending"
                  : `${e.pnl >= 0 ? "+" : ""}${currency(e.pnl)}`}
              </td>
              <td className="py-1.5 text-right font-medium tabular-nums">
                {currency(e.runningBalance)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
