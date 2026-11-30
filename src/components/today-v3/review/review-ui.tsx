"use client";

import { Check, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { SaveState } from "@/hooks/use-debounced-autosave";

/** Shared building blocks of the Today V3 trade review. */

export function Block({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-background/30">
      <div className="flex items-center gap-2 border-b border-border px-3 py-1.5">
        <h3 className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">{title}</h3>
        <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">{aside}</div>
      </div>
      <div className="space-y-2 p-3">{children}</div>
    </section>
  );
}

export function Saving({ state }: { state: SaveState }) {
  if (state === "saving") return <Loader2 className="size-3.5 animate-spin text-muted-foreground" />;
  if (state === "saved") return <Check className="size-3.5 text-success" />;
  return null;
}

export function YesNo({
  value,
  onChange,
  disabled,
  suggested,
  options = [
    { value: "yes", label: "Yes" },
    { value: "no", label: "No" },
  ],
}: {
  value: string | null;
  onChange: (v: string) => void;
  disabled: boolean;
  suggested?: string | null;
  options?: { value: string; label: string }[];
}) {
  return (
    <div className="flex shrink-0 gap-1">
      {options.map((o) => (
        <Button
          key={o.value}
          type="button"
          size="xs"
          variant={value === o.value ? "default" : "outline"}
          className={cn(value == null && suggested === o.value && "border-dashed border-primary text-primary")}
          aria-pressed={value === o.value}
          disabled={disabled}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </Button>
      ))}
    </div>
  );
}

export function QuestionRow({ prompt, children, sub }: { prompt: string; children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 py-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
      <div className="min-w-0">
        <p className="text-sm">{prompt}</p>
        {sub}
      </div>
      {children}
    </div>
  );
}

export function fmtR(r: number | null) {
  if (r == null) return "—";
  return `${r > 0 ? "+" : ""}${r.toFixed(2)}R`;
}

export function fmtMoney(n: number | null) {
  if (n == null) return null;
  const abs = Math.abs(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${n < 0 ? "−" : "+"}$${abs}`;
}

/** One of the review's four groups (Outcome · Execution · Decision · Lessons). */
export function ReviewGroup({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2.5" aria-label={title}>
      <div className="flex flex-wrap items-baseline gap-x-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
      {children}
    </section>
  );
}
