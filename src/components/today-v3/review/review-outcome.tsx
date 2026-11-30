"use client";

import { cn } from "@/lib/utils";
import { Block, fmtMoney, fmtR } from "@/components/today-v3/review/review-ui";
import type { V3ReviewDTO } from "@/server/services/trade-review-v3.service";
import type { ComparisonTone } from "@/domain/trades/review-summary";

/** Outcome group of the review — derived facts only, nothing is asked here. */

const ROW_TONE: Record<ComparisonTone, string> = {
  match: "text-success",
  differs: "text-foreground",
  neutral: "text-foreground",
  missing: "text-muted-foreground",
};

// ── RESULT ───────────────────────────────────────────────────────────────────

export function ResultBlock({ data }: { data: V3ReviewDTO }) {
  const r = data.result;
  const settlement =
    r.settlement === "SETTLED"
      ? "Settled"
      : r.settlement === "PENDING_SETTLEMENT"
        ? "Pending settlement — initial stop needed"
        : "Open — not settled";
  return (
    <Block title="Result">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-sm">
        <span
          className={cn(
            "text-base font-semibold",
            r.realizedR == null ? "text-muted-foreground" : r.realizedR > 0 ? "text-success" : r.realizedR < 0 ? "text-danger" : "",
          )}
        >
          {fmtR(r.realizedR)}
        </span>
        {fmtMoney(r.pnl) && <span>{fmtMoney(r.pnl)}</span>}
        <span className="text-muted-foreground">· {settlement}</span>
        {r.winLoss && <span className="text-muted-foreground">· {r.winLoss.toLowerCase()}</span>}
      </div>
      <p className="text-xs text-muted-foreground">
        {r.positionLabel}
        {r.remainingOpenPercent != null && r.remainingOpenPercent > 0 ? ` · ${r.remainingOpenPercent}% still open` : ""}
        {r.settlement !== "SETTLED" ? " · not classified win/loss until settled" : ""}
      </p>
    </Block>
  );
}

// ── PLAN VS ACTUAL ───────────────────────────────────────────────────────────

export function PlanVsActualBlock({ data }: { data: V3ReviewDTO }) {
  return (
    <Block title="Plan vs actual" aside={data.planVsActual.hasPlan ? "Locked plan at entry" : "No confirmed plan"}>
      <dl className="grid grid-cols-[minmax(110px,auto)_1fr] gap-x-3 gap-y-1 text-sm">
        {data.planVsActual.rows.map((row) => (
          <div key={row.key} className="contents">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className={cn("font-mono text-[13px]", ROW_TONE[row.tone])}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </Block>
  );
}

export function OverridesBlock({ data }: { data: V3ReviewDTO }) {
  const { limit, setupValidation, performanceRisk } = data.overrides;
  if (!limit && !setupValidation && !performanceRisk) return null;
  const ctx = limit?.context;
  return (
    <Block title="Overrides" aside="Facts — not verdicts">
      {limit && (
        <div className="space-y-1 rounded-lg border border-warning/30 bg-warning/5 p-2.5">
          <p className="text-sm font-medium">Daily limit override</p>
          <p className="text-sm">&ldquo;{limit.reason}&rdquo;</p>
          {ctx && (
            <ul className="space-y-0.5 font-mono text-xs text-muted-foreground">
              <li>At the time{ctx.at ? ` (${new Date(ctx.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})` : ""}:</li>
              {ctx.maxTrades != null && (
                <li>
                  trades {ctx.executedCount} / max {ctx.maxTrades}
                  {ctx.kinds.includes("MAX_TRADES") ? " — overridden" : ""}
                </li>
              )}
              {ctx.riskLimitPercent != null && (
                <li>
                  risk used {ctx.riskUsedPercent}%{ctx.projectedRiskPercent != null ? ` + ${ctx.projectedRiskPercent}%` : ""} / limit{" "}
                  {ctx.riskLimitPercent}%{ctx.kinds.includes("DAILY_RISK") ? " — overridden" : ""}
                </li>
              )}
            </ul>
          )}
        </div>
      )}
      {setupValidation && (
        <div className="rounded-lg border border-border p-2.5 text-sm">
          <p className="font-medium">Setup validation override</p>
          <p className="text-muted-foreground">
            {[setupValidation.reason?.replaceAll("_", " ").toLowerCase(), setupValidation.note].filter(Boolean).join(" — ") || "No reason recorded"}
          </p>
        </div>
      )}
      {performanceRisk && (
        <div className="rounded-lg border border-border p-2.5 text-sm">
          <p className="font-medium">Performance risk override</p>
          <p className="text-muted-foreground">
            {performanceRisk.riskPercent}% risk vs account default {performanceRisk.defaultRiskPercent}% (set before entry)
          </p>
        </div>
      )}
    </Block>
  );
}
