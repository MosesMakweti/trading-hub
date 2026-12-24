import Link from "next/link";
import { ArrowUpRight, CircleCheck, CircleDashed, ShieldCheck } from "lucide-react";
import { deriveDayPhase } from "@/domain/today/day-phase";
import { computeDayUsage, evaluateLimitState } from "@/domain/today/limit-state";
import { mandatoryProgress, allMandatoryComplete, type RoutineSnapshot } from "@/domain/today/routine-snapshot";
import type { getDashboardData } from "@/server/services/dashboard.service";

type DayData = Pick<
  Awaited<ReturnType<typeof getDashboardData>>,
  "tradingDay" | "todayKey" | "todayTrades" | "todayRisk" | "dailyPnl" | "dailyPerformance"
>;
const pct = (n: number) => n.toFixed(2) + "%";

export function TodayPanel({
  data: { tradingDay: day, todayKey, todayTrades, todayRisk: r, dailyPnl, dailyPerformance },
  reviews,
}: {
  data: DayData;
  reviews: number;
}) {
  const snapshot = day?.routineSnapshot as unknown as RoutineSnapshot | null;
  const mandatory = snapshot && mandatoryProgress(snapshot);
  const ready = !!(day?.routineReadyAt && snapshot && allMandatoryComplete(snapshot));
  const planned = !!day?.planCompletedAt;
  const phase = deriveDayPhase({
    archived: day?.status === "ARCHIVED",
    ready,
    planSet: planned,
    tradeCount: todayTrades.length,
  });
  const closed = phase === "CLOSED";
  const usage = computeDayUsage(
    todayTrades.map((t) => ({
      hasActualEntry: t.actualEntry != null,
      cancelled: t.reviewLifecycleStatus === "CANCELLED_NEVER_TRIGGERED",
      performanceRiskPercent: t.performanceRiskSnapshot?.riskPercent.toNumber() ?? null,
    })),
  );
  const max = day?.maxTradesPerDay ?? null;
  const budget = r.riskBudgetPercent;
  const limits = evaluateLimitState(usage, { riskLimitPercent: budget, maxTrades: max });
  const remaining = r.riskRemainingPercent;
  const report =
    dailyPerformance.some((d) => d.dateKey === todayKey && d.settledCount > 0 && d.settledPnl != null) &&
    dailyPnl.find((d) => d.dateKey === todayKey);
  const [label, title, description, action] = {
    PREPARING: [
      "Preparation",
      "Prepare for trading",
      mandatory?.total
        ? `${mandatory.completed} of ${mandatory.total} required steps complete. Confirm readiness in Today.`
        : "Check your routine and daily limits in Today.",
      day?.routineSnapshot ? "Continue in Today" : "Open Today",
    ],
    PLANNING: [
      "Planning",
      "Plan your session",
      "Preparation confirmed. Set your markets and trading plan.",
      "Open Today",
    ],
    TRADING: [
      "Trading",
      r.openTradeCount ? "Monitor exposure" : usage.executedCount ? "Review your activity" : "Session in progress",
      `${usage.executedCount} executed today · ${usage.pendingIdeaCount} pending ideas · ${reviews} unreviewed`,
      "Open trading desk",
    ],
    CLOSED: [
      "Day archived",
      "Session closed",
      `${usage.executedCount} executed today · ${reviews} unreviewed`,
      reviews ? "Review journal" : "Open journal",
    ],
  }[phase];
  return (
    <div className="dash-lead" data-closed={closed}>
      <section className="dash-focus" aria-label="Trading day">
        <div className="day-copy">
          <div className="day-state">
            <span />
            {label}
          </div>
          <h2>{title}</h2>
          <p>{description}</p>
          {closed && report && report.tradeCount > 0 && (
            <strong className="money">
              Daily P&amp;L · {report.pnl.toLocaleString("en-US", { style: "currency", currency: "USD" })}
            </strong>
          )}
          {!closed && (
            <div className="day-checks">
              {[
                [ready, "Routine"],
                [planned, "Plan"],
              ].map(([done, name]) => {
                const Icon = done ? CircleCheck : CircleDashed;
                return (
                  <span key={String(name)}>
                    <Icon aria-hidden size={15} />
                    {name} {done ? "complete" : "pending"}
                  </span>
                );
              })}
            </div>
          )}
          <div className="day-links">
            <Link className="dash-primary" href={closed ? `/journal/${todayKey}` : "/today"}>
              {action}
              <ArrowUpRight size={16} />
            </Link>
            {!closed && (
              <Link href={`/journal/${todayKey}`}>{reviews ? `Reviews (${reviews})` : "Today’s journal"}</Link>
            )}
          </div>
        </div>
      </section>
      <section className="dash-risk glass" aria-label="Daily risk">
        <div className="dash-section">
          <h2>
            <ShieldCheck size={19} />
            Daily risk
          </h2>
          <small>All accounts</small>
        </div>
        <div className="risk-value">
          <b>
            {!usage.riskComplete ? "≥ " : ""}
            {pct(r.riskUsedTodayPercent)}
          </b>{" "}
          used {budget != null && "of " + pct(budget)}
        </div>
        <div className="risk-track" data-warning={limits.risk === "OVER" || limits.risk === "AT_LIMIT"}>
          <i
            style={{ width: (budget && budget > 0 ? Math.min(100, (100 * r.riskUsedTodayPercent) / budget) : 0) + "%" }}
          />
        </div>
        <p data-alert={remaining != null && remaining <= 0}>
          {remaining == null ? (
            <Link href="/today">No daily budget set ↗</Link>
          ) : !usage.riskComplete ? (
            "Remaining risk unavailable"
          ) : remaining < 0 ? (
            pct(-remaining) + " over budget"
          ) : (
            pct(remaining) + " remaining"
          )}
        </p>
        {!usage.riskComplete && <small>Some risk snapshots are missing.</small>}
        <dl>
          <div>
            <dt>Open exposure · {r.openTradeCount} open</dt>
            <dd>{pct(r.openExposurePercent)}</dd>
          </div>
          <div>
            <dt>
              Trades today
              {limits.trades === "OVER" ? " · over limit" : limits.trades === "AT_LIMIT" ? " · limit reached" : ""}
            </dt>
            <dd data-alert={limits.trades === "OVER" || limits.trades === "AT_LIMIT"}>
              {usage.executedCount} / {max ?? "No limit"}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
