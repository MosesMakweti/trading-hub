import { InstrumentList } from "@/components/brand/instrument-glyph";
import Link from "next/link";

import { DeleteSessionButton } from "./delete-session-button";

import { cn } from "@/lib/utils";
import type { SimAccountSummaryDTO } from "@/types/simulation";
import { fmtMoney, fmtWallClock, pnlTone } from "./format";

const STATUS_LABEL: Record<
  SimAccountSummaryDTO["status"],
  { label: string; tone: string }
> = {
  CREATED: {
    label: "Not started",
    tone: "border-border text-muted-foreground",
  },
  ACTIVE: { label: "Active", tone: "border-success/40 text-success" },
  PASSED: { label: "Passed", tone: "border-primary/50 text-primary" },
  FAILED: { label: "Failed", tone: "border-danger/50 text-danger" },
  BREACHED: { label: "Breached", tone: "border-danger/50 text-danger" },
  COMPLETED: { label: "Completed", tone: "border-primary/50 text-primary" },
  SUSPENDED: { label: "Suspended", tone: "border-warning/50 text-warning" },
  ARCHIVED: { label: "Archived", tone: "border-border text-muted-foreground" },
};

export function SimStatusPill({
  status,
}: {
  status: SimAccountSummaryDTO["status"];
}) {
  const s = STATUS_LABEL[status];
  return (
    <span
      className={cn(
        "rounded border px-1.5 py-px text-[11px] font-medium",
        s.tone,
      )}
    >
      {s.label}
    </span>
  );
}

/** One simulation account in a list: where its clock is, and where its money is. */
export function SimAccountCard({ account }: { account: SimAccountSummaryDTO }) {
  return (
    <div className="relative bt-account">
      <Link
        href={`/backtesting/terminal/${account.id}`}
        className="group block panel border border-border bg-card pb-10 shadow-sm transition-colors hover:border-foreground/20 focus-visible:outline-2 focus-visible:outline-primary"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="bt-kicker">
              {account.product === "PROP_FIRM"
                ? "Prop simulation"
                : "Strategy test"}
            </span>
            <h3 className="truncate font-medium">{account.name}</h3>
            {account.strategyLabel && (
              <p className="text-sm">{account.strategyLabel}</p>
            )}
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              <InstrumentList symbols={account.assets} /> · {fmtWallClock(account.period.start)}{" "}
              → {fmtWallClock(account.period.end)}
            </p>
          </div>
          <SimStatusPill
            status={account.archived ? "ARCHIVED" : account.status}
          />
        </div>
        <dl className="mt-4 grid grid-cols-3 gap-3">
          <div>
            <dt className="text-[11px] font-medium text-muted-foreground">
              Balance
            </dt>
            <dd className="font-mono text-sm tabular-nums">
              {fmtMoney(account.balance, account.currency)}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium text-muted-foreground">
              Result
            </dt>
            <dd
              className={cn(
                "font-mono text-sm tabular-nums",
                pnlTone(account.netResult),
              )}
            >
              {fmtMoney(account.netResult, account.currency, { sign: true })}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium text-muted-foreground">
              Trades
            </dt>
            <dd className="font-mono text-sm tabular-nums">
              {account.closedTrades}
              {account.openPositions > 0 && (
                <span className="text-muted-foreground">
                  {" "}
                  +{account.openPositions} open
                </span>
              )}
            </dd>
          </div>
        </dl>
        <div className="mt-4 space-y-1">
          <div
            className="h-1 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Replay progress through the period"
            aria-valuenow={Math.round(account.progressPercent)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-progress"
              style={{ width: `${account.progressPercent}%` }}
            />
          </div>
          <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {account.clockTime
              ? `At ${fmtWallClock(account.clockTime)}`
              : "Replay not started"}
          </p>
        </div>
      </Link>
      {account.product === "STRATEGY_LAB" && (
        <Link
          className="absolute bottom-3 left-4 text-xs font-medium text-primary hover:underline"
          href={`/backtesting/lab/results/${account.id}`}
        >
          Analyse results →
        </Link>
      )}
      <DeleteSessionButton
        kind={account.product === "PROP_FIRM" ? "PROP" : "LAB"}
        id={account.id}
        name={account.name}
        label={account.product === "PROP_FIRM" ? "Delete challenge" : "Delete"}
        className="absolute bottom-2 right-2 h-7 px-2 text-xs"
      />
    </div>
  );
}
