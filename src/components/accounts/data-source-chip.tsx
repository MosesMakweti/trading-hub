import { cn } from "@/lib/utils";

/**
 * Says where an account's numbers come from, so the virtual Performance
 * Account and real broker / prop-firm balances are never read as the same
 * kind of money (PRODUCT.md: keep them separate).
 */
export function DataSourceChip({ kind, className }: { kind: "virtual" | "real"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-sans text-[11px] font-medium tracking-normal",
        kind === "virtual" ? "border-primary/30 bg-primary/10 text-primary" : "border-border bg-muted/60 text-muted-foreground",
        className,
      )}
      title={kind === "virtual" ? "Simulated ledger that every analytics number is derived from" : "Balances you record from your broker or prop firm"}
    >
      <span className={cn("size-1.5 rounded-full", kind === "virtual" ? "bg-primary" : "bg-muted-foreground")} aria-hidden />
      {kind === "virtual" ? "Virtual ledger" : "Real broker data"}
    </span>
  );
}
