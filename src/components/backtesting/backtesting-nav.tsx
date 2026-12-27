"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

/**
 * Backtesting's section navigation: Overview plus the run-scoped Session,
 * Journal and Analytics. On the Overview (no run in context) the run-scoped
 * items point at the most recently worked-on active run, and are disabled when
 * there's none — never a dead link. "Historical data" manages the Native
 * Replay MT5 datasets, which belong to the user rather than to a run.
 */
export function BacktestingNav({ runId }: { runId: string | null }) {
  const pathname = usePathname();
  const items = [
    { label: "All runs", href: "/backtesting/legacy", active: pathname === "/backtesting/legacy" },
    ...(["session", "replay", "journal", "analytics"] as const).map((segment) => ({
      label: segment[0].toUpperCase() + segment.slice(1),
      href: runId ? `/backtesting/${runId}/${segment}` : null,
      active: runId != null && pathname.startsWith(`/backtesting/${runId}/${segment}`),
    })),
    // Native Replay — imported MT5 M1 market data (user-owned, shared by runs).
    { label: "Historical data", href: "/backtesting/data", active: pathname.startsWith("/backtesting/data") },
  ];

  return (
    <nav aria-label="Backtesting" className="glass overflow-x-auto rounded-xl">
      <ul className="flex min-w-max items-center gap-1 p-1">
        {items.map((item) => (
          <li key={item.label}>
            {item.href ? (
              <Link
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-10 items-center rounded-lg px-3 text-sm font-medium motion-safe:transition-colors focus-visible:ring-2",
                  item.active ? "bg-(--tdm-cobalt) text-white shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-disabled="true"
                title="Create or continue a run first"
                className="inline-flex h-9 cursor-not-allowed items-center px-3 text-sm font-medium text-muted-foreground/50"
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
