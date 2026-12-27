"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { BUILTIN_SESSIONS, occurrencesBetween, type SessionDef } from "@/domain/charting/sessions";

/**
 * Live global market-session timeline. Computed, not decorative: occurrences
 * come from the DST-correct session model (domain/charting/sessions), in UTC,
 * and the "now" marker is the viewer's clock. Shows a 24h window (6h back,
 * 18h ahead) in the viewer's local time, which session is open, and the
 * countdown to the next open/close.
 *
 * Renders a static skeleton until mounted (the clock is client-only), so it
 * never causes a hydration mismatch.
 */
const IDS = ["tokyo", "london", "newyork"] as const;
const LABEL: Record<(typeof IDS)[number], string> = { tokyo: "Tokyo", london: "London", newyork: "New York" };
const SESSIONS = IDS.map((id) => BUILTIN_SESSIONS.find((s) => s.id === id)).filter(Boolean) as SessionDef[];
const BACK = 6 * 60;
const SPAN = 24 * 60;

function fmtDur(min: number) {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return h ? `${h}h ${m.toString().padStart(2, "0")}m` : `${m}m`;
}

function useNowMinute() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Math.floor(Date.now() / 60_000));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

export interface SessionState {
  id: string;
  name: string;
  open: boolean;
  /** Minutes until it closes (open) or opens (closed); null if none soon. */
  minutes: number | null;
  bands: { start: number; end: number }[];
}

export function sessionStates(now: number): SessionState[] {
  const from = now - BACK;
  const to = from + SPAN;
  return SESSIONS.map((def) => {
    const occ = occurrencesBetween(def, from - SPAN, to + SPAN, "UTC");
    const current = occ.find((o) => o.start <= now && now < o.end);
    const next = occ.find((o) => o.start > now);
    return {
      id: def.id,
      name: LABEL[def.id as keyof typeof LABEL] ?? def.name,
      open: !!current,
      minutes: current ? current.end - now : next ? next.start - now : null,
      bands: occ.filter((o) => o.end > from && o.start < to).map((o) => ({ start: Math.max(o.start, from), end: Math.min(o.end, to) })),
    };
  });
}

/** Full timeline (Today hero / dashboards). `variant="hero"` = white-on-art. */
export function MarketSessionsTimeline({ variant = "surface", clock = false, className }: { clock?: boolean; variant?: "surface" | "hero"; className?: string }) {
  const now = useNowMinute();
  const hero = variant === "hero";
  const from = now == null ? 0 : now - BACK;
  const states = now == null ? null : sessionStates(now);
  const pct = (m: number) => `${((m - from) / SPAN) * 100}%`;
  const ticks = now == null ? [] : Array.from({ length: 7 }, (_, i) => from + i * 240);

  return (
    <div
      className={cn(
        "w-full rounded-xl p-4",
        hero ? "border border-white/15 bg-white/10 text-white backdrop-blur-md" : "glass",
        className,
      )}
      aria-label="Global market sessions"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className={cn("text-xs font-semibold", hero ? "text-white/70" : "text-muted-foreground")}>Market sessions</div>
        <div className={cn("text-[11px] tabular-nums", hero ? "text-white/60" : "text-muted-foreground")}>{clock && now != null ? new Date(now * 60000).toLocaleTimeString(undefined, {hour:"2-digit",minute:"2-digit"}) + " local" : "your local time"}</div>
      </div>
      <div className="relative space-y-2.5">
        {(states ?? SESSIONS.map((s) => ({ id: s.id, name: LABEL[s.id as keyof typeof LABEL], open: false, minutes: null, bands: [] }))).map((s) => (
          <div key={s.id} className="grid grid-cols-[5.5rem_1fr] items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-medium">
              <span className={cn("size-1.5 rounded-full", s.open ? "live-dot bg-brand-lime" : hero ? "bg-white/30" : "bg-muted-foreground/40")} />
              <span className={cn(!s.open && (hero ? "text-white/65" : "text-muted-foreground"))}>{s.name}</span>
            </div>
            <div className={cn("relative h-2.5 overflow-hidden rounded-full", hero ? "bg-white/10" : "bg-muted")}>
              {s.bands.map((b, i) => (
                <div
                  key={i}
                  className={cn("absolute inset-y-0 rounded-full", s.open ? "bg-brand-lime/85" : hero ? "bg-white/35" : "bg-primary/45")}
                  style={{ left: pct(b.start), width: `${((b.end - b.start) / SPAN) * 100}%` }}
                />
              ))}
            </div>
          </div>
        ))}
        {now != null && (
          <div className="pointer-events-none absolute inset-y-[-4px] right-0 left-[6.25rem]">
            <div className={cn("absolute inset-y-0 w-px", hero ? "bg-white" : "bg-foreground")} style={{ left: pct(now) }}>
              <div className={cn("absolute -top-1 -left-[3px] size-[7px] rounded-full", hero ? "bg-white" : "bg-foreground")} />
            </div>
          </div>
        )}
      </div>
      <div className="mt-1.5 ml-[6.25rem] flex justify-between">
        {ticks.map((t) => (
          <span key={t} className={cn("text-[10px] tabular-nums", hero ? "text-white/50" : "text-muted-foreground")}>
            {new Date(t * 60_000).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
          </span>
        ))}
      </div>
      {states && (
        <div className={cn("mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs", hero ? "text-white/75" : "text-muted-foreground")}>
          {states.map((s) =>
            s.minutes == null ? null : (
              <span key={s.id} className="tabular-nums">
                <span className={cn("font-medium", hero ? "text-white" : "text-foreground")}>{s.name}</span> {s.open ? "closes in" : "opens in"} {fmtDur(s.minutes)}
              </span>
            ),
          )}
        </div>
      )}
    </div>
  );
}

/** Compact status for the sidebar footer: which markets are open right now. */
export function MarketStatusCompact({ className }: { className?: string }) {
  const now = useNowMinute();
  const states = now == null ? null : sessionStates(now);
  const open = states?.filter((s) => s.open) ?? [];
  const next = states?.filter((s) => !s.open && s.minutes != null).sort((a, b) => (a.minutes ?? 0) - (b.minutes ?? 0))[0];
  return (
    <div className={cn("rounded-lg border border-sidebar-border bg-sidebar-accent/60 px-2.5 py-2 text-xs", className)} aria-live="polite">
      <div className="flex items-center gap-1.5 font-medium">
        <span className={cn("size-1.5 shrink-0 rounded-full", open.length ? "live-dot bg-brand-lime" : "bg-muted-foreground/50")} />
        {states == null ? "Markets" : open.length ? `${open.map((s) => s.name).join(" · ")} open` : "Markets closed"}
      </div>
      {next && next.minutes != null && (
        <div className="mt-0.5 pl-3 text-[11px] text-muted-foreground tabular-nums">
          {next.name} opens in {fmtDur(next.minutes)}
        </div>
      )}
    </div>
  );
}
