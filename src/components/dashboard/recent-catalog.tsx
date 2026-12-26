"use client";
import Link from "next/link";
import { LayoutGrid, List } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useTradeFinder } from "@/components/shared/trade-finder";

export function RecentCatalog({
  records,
}: {
  records: { direction: string; text: string; row: ReactNode; card: ReactNode }[];
}) {
  const { matches, controls } = useTradeFinder();
  const [tiles, setTiles] = useState(false);
  const rows = records.filter((r) => matches(r.direction, r.text));
  return (
    <div className="recent-catalog" data-tiles={tiles}>
      <div className="record-tools">
        {controls("Search recent trades by symbol, account, date or status", rows.length, records.length)}
        <div className="record-layout">
          {[false, true].map((grid) => (
            <button
              type="button"
              key={String(grid)}
              aria-label={grid ? "Trade cards" : "Trade table"}
              aria-pressed={tiles === grid}
              onClick={() => setTiles(grid)}
            >
              {grid ? <LayoutGrid size={16} /> : <List size={16} />}
            </button>
          ))}
        </div>
      </div>
      {!rows.length ? (
        <p className="p-5 text-center text-sm">No matching recent trades. Clear filters to see all.</p>
      ) : (
        <>
          <div className="trade-cards">
            {rows.map((r) => r.card)}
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
              <tbody>{rows.map((r) => r.row)}</tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
