import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

/** A row of candles rising in sequence — the app's contextual loading mark. */
export function CandleLoader({ className, label = "Loading" }: { className?: string; label?: string }) {
  const heights = [40, 65, 50, 80, 60, 95, 75];
  return (
    <div role="status" aria-label={label} className={cn("candle-loader flex h-10 items-end gap-1", className)}>
      {heights.map((h, i) => (
        <span
          key={i}
          className={cn("w-1.5 rounded-sm", i === heights.length - 2 ? "bg-highlight-ink" : "bg-primary")}
          style={{ height: `${h}%`, animationDelay: `${i * 90}ms` }}
        />
      ))}
    </div>
  );
}

/** Placeholder in the exact shape of a ModuleHero, so pages don't jump. */
export function HeroSkeleton({ size = "lg" }: { size?: "lg" | "md" | "sm" }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border bg-[linear-gradient(120deg,var(--tdm-cobalt-deep),var(--tdm-cobalt))] p-6 dark:bg-[linear-gradient(120deg,var(--tdm-midnight),var(--tdm-charcoal-2))]",
        size === "lg" ? "min-h-[17rem]" : size === "md" ? "min-h-[11rem]" : "min-h-[7.5rem]",
      )}
    >
      <div className="space-y-3">
        <div className="h-5 w-36 rounded-full bg-white/15" />
        <div className="h-9 w-72 max-w-full rounded-lg bg-white/15" />
        <div className="h-4 w-96 max-w-full rounded bg-white/10" />
      </div>
      <CandleLoader className="absolute right-8 bottom-6 opacity-70" />
    </div>
  );
}

/** Generic module loading state: hero placeholder + content blocks. */
export function ModuleLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <HeroSkeleton />
      <div className="panel-grid sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-[var(--panel-radius)]" />
        ))}
      </div>
      <Skeleton className="h-72 rounded-2xl" />
    </div>
  );
}
