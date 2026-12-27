"use client";

import { InstrumentLabel } from "@/components/brand/instrument-glyph";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Bell } from "lucide-react";

import { GlassToolbar } from "@/components/ui/glass";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SessionCountdown } from "@/components/dashboard/session-countdown";
import { PrivacyModeToggle } from "@/components/dashboard/privacy-mode";
import { useTransition } from "react";
import { type DateRangePreset } from "@/lib/date-ranges";
import type { SessionWindow } from "@/domain/schedule/session-countdown";

const ALL = "__all__";
const PRESETS = ["week", "month", "3months", "year"] as const;

export interface UnreviewedTradeSummary {
  id: string;
  dateKey: string;
  assetSymbol: string;
  direction: string;
  time: string;
}

export function CommandBar({
  accounts,
  preset,
}: {
  accounts: { id: string; name: string }[];
  preset: DateRangePreset;
}) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function setPreset(next: Exclude<DateRangePreset, "custom">) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("range", next);
    params.delete("from");
    params.delete("to");
    start(() => router.push(`${pathname}?${params.toString()}`, { scroll: false }));
  }

  function setAccount(next: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (next == null) params.delete("account");
    else params.set("account", next);
    start(() => router.push(`${pathname}?${params.toString()}`, { scroll: false }));
  }

  const currentAccount = searchParams.get("account") ?? ALL;

  return (
    <GlassToolbar aria-label="Performance filters" className="dash-toolbar" aria-busy={pending}>
      {pending && <span role="status">Updating…</span>}
      <Select
        items={[{ value: ALL, label: "All accounts" }, ...accounts.map((a) => ({ value: a.id, label: a.name }))]}
        value={currentAccount}
        onValueChange={(v) => setAccount(v === ALL ? null : v)}
      >
        <SelectTrigger
          className={currentAccount !== ALL ? "h-8 border-primary/50 text-xs" : "h-8 text-xs text-muted-foreground"}
          aria-label="Account"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="min-w-48">
          <div className="px-2 py-1.5 text-xs text-muted-foreground">Performance scope</div>
          <SelectItem value={ALL}>All accounts</SelectItem>
          {accounts.map((a) => (
            <SelectItem key={a.id} value={a.id}>
              {a.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {PRESETS.map((p) => (
        <Button
          aria-pressed={preset === p}
          key={p}
          size="sm"
          variant={preset === p ? "default" : "outline"}
          onClick={() => setPreset(p)}
        >
          {{ week: "7D", month: "1M", "3months": "3M", year: "1Y" }[p]}
        </Button>
      ))}
    </GlassToolbar>
  );
}
export function DayTools({
  sessions,
  unreviewedTrades,
}: {
  sessions: SessionWindow[];
  unreviewedTrades: UnreviewedTradeSummary[];
}) {
  return (
    <div className="day-tools">
      <SessionCountdown sessions={sessions} />
      <div className="ml-auto flex items-center gap-1.5">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={`Trade reviews, ${unreviewedTrades.length} pending`}
                title="Today’s trade reviews"
                className="relative"
              />
            }
          >
            <Bell />
            {unreviewedTrades.length > 0 && (
              <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-danger text-[10px] font-medium text-danger-foreground">
                {unreviewedTrades.length > 9 ? "9+" : unreviewedTrades.length}
              </span>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72 max-w-[92vw]">
            {unreviewedTrades.length === 0 ? (
              <div className="px-2 py-3 text-center text-xs text-muted-foreground">No unreviewed trades today.</div>
            ) : (
              unreviewedTrades.map((t) => (
                <DropdownMenuItem key={t.id} render={<Link href={`/journal/${t.dateKey}/trades/${t.id}`} />}>
                  <span className="font-medium">
                    <InstrumentLabel symbol={t.assetSymbol} /> · {t.direction}
                    <small className="block text-muted-foreground">Final review pending →</small>
                  </span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {t.dateKey}
                    <br />
                    {t.time}
                  </span>
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <PrivacyModeToggle />
      </div>
    </div>
  );
}
