import Link from "next/link";
import { ArrowUpRight, CircleCheck, CircleDashed, ShieldCheck } from "lucide-react";
import { deriveDayPhase, loggedBeforeReadiness } from "@/domain/today/day-phase";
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
  reviewId,
}: {
  data: DayData;
  reviews: number;
  reviewId?: string;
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
  const budget =
    r.riskBudgetPercent != null && Number.isFinite(r.riskBudgetPercent) && r.riskBudgetPercent > 0
      ? r.riskBudgetPercent
      : null;
  const limits = evaluateLimitState(usage, { riskLimitPercent: budget, maxTrades: max });
  const remaining = budget == null ? null : r.riskRemainingPercent;
  const early = todayTrades.filter(
    (t) =>
      t.reviewLifecycleStatus !== "CANCELLED_NEVER_TRIGGERED" &&
      loggedBeforeReadiness(t.createdAt.toISOString(), day?.routineReadyAt?.toISOString() ?? null),
  ).length;
  const riskHit = limits.risk === "OVER" || limits.risk === "AT_LIMIT";
  const journal = "/journal/" + todayKey;
  const reviewLink = reviews === 1 && reviewId ? journal + "/trades/" + reviewId : journal;
  const activity =
    usage.executedCount + " executed · " + usage.pendingIdeaCount + " ideas · " + reviews + " awaiting review";
  const report =
    dailyPerformance.some((d) => d.dateKey === todayKey && d.settledCount > 0 && d.settledPnl != null) &&
    dailyPnl.find((d) => d.dateKey === todayKey);
  // Archived days are read-only. Live limits take precedence over readiness and reviews.
  const [label, title, description, action, href] = closed
    ? ["Day archived", "Session closed", activity, reviews ? "Review trades" : "Open journal", reviewLink]
    : limits.overrideRequiredForNewTrade
      ? [
          "Limit alert",
          riskHit ? "Daily risk limit reached" : "Trade limit reached",
          activity,
          "Review limits",
          "/today",
        ]
      : early && !ready
        ? [
            "Preparation incomplete",
            "Check your routine",
            early + " trade" + (early === 1 ? "" : "s") + " logged before readiness confirmation.",
            "Review readiness",
            "/today",
          ]
        : reviews
          ? [
              "Execution review",
              "Review your trades",
              activity,
              reviews === 1 ? "Review trade" : "Review trades",
              reviewLink,
            ]
          : !ready
            ? [
                "Preparation",
                day?.routineSnapshot ? "Continue preparation" : "Prepare for trading",
                mandatory?.total
                  ? mandatory.completed +
                    " of " +
                    mandatory.total +
                    " required steps complete. Confirm readiness in Today."
                  : "Check your routine and daily limits in Today.",
                "Open Today",
                "/today",
              ]
            : usage.executedCount || usage.pendingIdeaCount || r.openTradeCount
              ? [
                  "Trading",
                  r.openTradeCount ? "Monitor exposure" : "Trading activity",
                  activity,
                  "Open trading desk",
                  "/today",
                ]
              : !planned
                ? [
                    "Planning",
                    "Plan your session",
                    "Routine confirmed. Set your markets and trading plan.",
                    "Open Today",
                    "/today",
                  ]
                : ["Ready", "Ready for trading", "Routine and plan confirmed.", "Open trading desk", "/today"];
  return (
    <div className="dash-lead" data-closed={closed}>
      <section
        className="dash-focus"
        data-alert={!closed && limits.overrideRequiredForNewTrade}
        aria-label="Trading day"
      >
        <div className="day-copy">
          <div className="day-state">
            <span />
            {label}
          </div>
          <h2>{title}</h2>
          <p>
            {description}
            {early > 0 && ready && !closed ? " · " + early + " logged before readiness" : ""}
          </p>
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
            <Link className="dash-primary" href={href}>
              {action}
              <ArrowUpRight size={16} />
            </Link>
            {!closed && (
              <Link href={href !== "/today" ? "/today" : reviews ? reviewLink : journal}>
                {href !== "/today" ? "Open Today" : reviews ? `Reviews (${reviews})` : "Today’s journal"}
              </Link>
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
        {budget != null && usage.riskComplete && (
          <div className="risk-track" data-warning={limits.risk === "OVER" || limits.risk === "AT_LIMIT"}>
            <i style={{ width: Math.min(100, (100 * r.riskUsedTodayPercent) / budget) + "%" }} />
          </div>
        )}
        <p data-alert={remaining != null && remaining <= 0}>
          {budget != null && usage.riskComplete && ((100 * r.riskUsedTodayPercent) / budget).toFixed(1) + "% used · "}
          {remaining == null ? (
            <Link href="/today">Daily limit not configured · Set limit →</Link>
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
            <dd>{r.openExposurePercent == null ? "Unavailable" : pct(r.openExposurePercent)}</dd>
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
