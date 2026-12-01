import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { CountUp, type CountUpConfig } from "@/components/analytics/count-up";

/**
 * MetricLedger — a titled group of related figures as label/value rows, led by
 * one headline row. Replaces walls of identical KPI tiles (Analytics overview,
 * Prop Firms market overview): related numbers read together, and the eye
 * gets one headline per group instead of a dozen equal boxes.
 */
export function MetricLedger({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="glass rounded-2xl p-4" aria-label={title}>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h3 className="text-[15px] font-semibold">{title}</h3>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      <dl className="divide-y divide-border/60">{children}</dl>
    </section>
  );
}

export function LedgerRow({
  label,
  sub,
  value,
  tone = "neutral",
  lead = false,
  count,
}: {
  label: string;
  sub?: string;
  value: string;
  tone?: "success" | "danger" | "neutral";
  /** The ledger's headline row: a larger figure. */
  lead?: boolean;
  /** Optional count-up for the figure (reduced motion shows the final value). */
  count?: CountUpConfig;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2">
      <dt className="min-w-0">
        <span className="text-sm text-muted-foreground">{label}</span>
        {sub && <span className="block text-xs text-muted-foreground/70">{sub}</span>}
      </dt>
      <dd
        className={cn(
          "figure shrink-0",
          lead ? "text-[1.6rem]" : "text-base",
          tone === "success" && "text-success",
          tone === "danger" && "text-danger",
        )}
      >
        {count ? <CountUp {...count} /> : value}
      </dd>
    </div>
  );
}

