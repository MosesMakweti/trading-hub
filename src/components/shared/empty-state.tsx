import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * EmptyState — an illustrated invitation, not a blank box. A faint
 * candlestick motif and grid sit behind the module icon on a cobalt
 * medallion, so even an empty page reads as part of a trading environment.
 * The motif is purely decorative (aria-hidden) and theme-aware.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  size = "default",
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
  /** "compact": one row (icon, text, action) for sub-sections, so several
   *  empty sections on one page don't each take a full-height panel. */
  size?: "default" | "compact";
}) {
  if (size === "compact") {
    return (
      <div className={cn("flex flex-wrap items-center gap-3 rounded-[var(--inset-radius)] bg-muted/30 border border-dashed border-border px-4 py-3.5", className)}>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{title}</p>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        {action}
      </div>
    );
  }
  return (
    <div className={cn("empty-invitation glass relative isolate flex flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl px-6 py-8 sm:py-12 text-center", className)}>
      <EmptyMotif />
      <div className="relative mb-1 flex size-16 items-center justify-center">
        <div aria-hidden className="absolute inset-0 rounded-2xl bg-primary/12 ring-1 ring-primary/25" />
        <div aria-hidden className="absolute -inset-3 rounded-[1.4rem] ring-1 ring-primary/10" />
        <div className="bg-brand-gradient relative flex size-11 items-center justify-center rounded-xl text-white shadow-glow">
          <Icon className="size-5.5" />
        </div>
      </div>
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}

/** Decorative backdrop: grid + a quiet rising candle sequence. */
function EmptyMotif() {
  const candles = [
    [40, 92, 120, 100, 112], [70, 84, 112, 96, 88], [100, 78, 104, 86, 98], [130, 66, 98, 90, 72],
    [160, 60, 84, 70, 78], [190, 48, 80, 74, 56], [220, 44, 66, 52, 60], [250, 30, 58, 54, 36],
    [280, 26, 46, 34, 40], [310, 16, 42, 38, 22],
  ];
  return (
    <svg aria-hidden viewBox="0 0 360 140" preserveAspectRatio="xMidYMid slice" className="surface-grid pointer-events-none absolute inset-0 -z-10 size-full opacity-60 [mask-image:radial-gradient(60%_75%_at_50%_50%,transparent_35%,black_80%)]">
      {candles.map(([x, h, l, o, c], i) => {
        const up = c < o;
        return (
          <g key={i} opacity={0.14 + i * 0.025}>
            <line x1={x} x2={x} y1={h} y2={l} stroke={up ? "var(--primary)" : "var(--muted-foreground)"} strokeWidth={1.2} />
            <rect x={x - 5} y={Math.min(o, c)} width={10} height={Math.max(2, Math.abs(o - c))} rx={1.5} fill={up ? "var(--primary)" : "var(--muted-foreground)"} />
          </g>
        );
      })}
      <circle cx={310} cy={10} r={3} fill="var(--highlight-ink)" opacity={0.7} />
    </svg>
  );
}
