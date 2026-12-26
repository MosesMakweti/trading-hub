"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, FlagOff, Sun } from "lucide-react";

import { formatDateKeyLong } from "@/lib/date";
import { reopenDay } from "@/actions/today.actions";
import { acknowledgePreparationNoticeAction } from "@/actions/preparation.actions";
import { useDayRef } from "@/components/workspace/workspace-context";
import { PreSessionRoutineSection } from "@/components/today/pre-session-routine-section";
import { allMandatoryComplete, mandatoryProgress } from "@/domain/today/routine-snapshot";
import { computeDayUsage, evaluateLimitState } from "@/domain/today/limit-state";
import {
  buildStatusWarnings,
  defaultPhase,
  deriveDayPhase,
  loggedBeforeReadiness,
  type PhaseKey,
} from "@/domain/today/day-phase";
import { DayStatusStrip, fmtPercent } from "@/components/today-v3/day-status-strip";
import { CarryForwardStrip } from "@/components/today-v3/carry-forward-strip";
import { flushPendingAutosaves } from "@/hooks/use-debounced-autosave";
import { GlassSurface } from "@/components/ui/glass";
import { WorkflowStages, steps, type Step, type StepStatus } from "@/components/today-v3/workflow-stages";
import { formatSignedCurrency } from "@/components/journal/workspace/workspace-ui";
import { MarketSessionsTimeline } from "@/components/brand/market-sessions";
import { PlanPhase } from "@/components/today-v3/plan-phase";
import { TradePhase, orderRows } from "@/components/today-v3/trade-phase";
import { ClosePhase } from "@/components/today-v3/close-phase";
import { PreparationSummary } from "@/components/today-v3/preparation-summary";
import { PreparationBreakNotice } from "@/components/today-v3/preparation-notice";
import { readinessFeedback } from "@/lib/preparation-format";
import { QuickIdeaSheet, type QuickIdeaRequest } from "@/components/today-v3/trade/quick-idea-sheet";
import type { TradeListRow } from "@/components/today-v3/trade/trade-list";
import { deriveLifecycleWithReview, type TradeStageKey } from "@/domain/trades/trade-lifecycle";
import { ideaDefaults } from "@/domain/today/idea-inheritance";
import type { DailyAssetAnalysisDTO } from "@/types/today";
import type { OpportunityListItemDTO } from "@/types/opportunity";
import type { TradingWorkspaceV3Data } from "@/server/services/trading-workspace.service";

/**
 * Today V3 — the LIVE Today orchestration shell:
 * Day header → Status strip → Carry-forward → Phase rail → Prepare · Plan ·
 * Trade · Close. Mounted only by app/(app)/today/page.tsx; the Backtesting
 * Session and Replay keep mounting the V2 TodayWorkspace, and both share the
 * same leaf components and domain logic (Decision 11).
 *
 * Decision 1: Plan is always open; readiness (routine) gates TRADING only.
 */
export function TodayV3Workspace(data: TradingWorkspaceV3Data) {
  const {
    day,
    routine,
    todaysPlan,
    trades,
    dailyAssetAnalyses,
    sessionWindows,
    todaysRules,
    carryForward,
    reviewCommitments,
    commitmentDailyStates,
    commitmentAdherence,
    carriedTrades,
    lifecycleFacts,
    closeDay,
  } = data;
  const dayRef = useDayRef(day.dateKey);
  const router = useRouter();
  const archived = day.status === "ARCHIVED";

  // Preparation Score (Phase 3) — server read model only; no schedule → nothing renders.
  const preparation = data.preparation?.configured ? data.preparation : null;
  const [dismissedNotice, setDismissedNotice] = useState<string | null>(null);
  const [dismissing, startDismiss] = useTransition();
  const notice =
    preparation?.notice && preparation.notice.recordId !== dismissedNotice ? preparation.notice : null;
  function dismissNotice(recordId: string) {
    setDismissedNotice(recordId); // optimistic; the server records the acknowledgment
    startDismiss(async () => {
      const r = await acknowledgePreparationNoticeAction({ recordId });
      if (!r.success) {
        setDismissedNotice(null);
        toast.error(r.error);
      }
    });
  }
  // Quiet score feedback, ONLY for a readiness confirmation made here: the
  // flag is armed by onReadyChange(true) and consumed by the first refreshed
  // read model after it. Refreshes (incl. the cutoff refresh that finalizes
  // a day as INCOMPLETE/MISSED) and repeated renders never toast.
  const awaitingReadinessFeedback = useRef(false);
  useEffect(() => {
    if (!awaitingReadinessFeedback.current) return;
    awaitingReadinessFeedback.current = false;
    const feedback = readinessFeedback(true, preparation?.today, preparation?.streak.restartedToday ?? false);
    if (feedback) toast.success(feedback.title, { description: feedback.description });
  }, [preparation]);

  // Same readiness rule as V2: confirmation AND every mandatory item still
  // complete; `optimisticReady` unlocks the moment the routine confirms.
  const [optimisticReady, setOptimisticReady] = useState(false);
  const serverReady = routine.readyAt != null && allMandatoryComplete(routine.snapshot);
  const ready = optimisticReady || serverReady;
  const initialRemaining = (() => {
    const m = mandatoryProgress(routine.snapshot);
    return m.total - m.completed;
  })();
  const [mandatoryRemaining, setMandatoryRemaining] = useState(initialRemaining);
  const onMandatoryRemainingChange = useCallback((n: number) => setMandatoryRemaining(n), []);

  const facts = { archived, ready, planSet: todaysPlan.planComplete, tradeCount: trades.length };
  const [active, setActive] = useState<PhaseKey>(() => defaultPhase(facts));

  const usage = computeDayUsage(
    trades.map((t) => ({
      hasActualEntry: t.actualEntry != null,
      cancelled: t.reviewLifecycleStatus === "CANCELLED_NEVER_TRIGGERED",
      performanceRiskPercent: t.performanceRisk?.riskPercent ?? null,
    })),
  );
  const limits = { riskLimitPercent: todaysPlan.riskBudgetPercent, maxTrades: todaysPlan.maxTradesPerDay };
  const limitState = evaluateLimitState(usage, limits);
  const loggedBeforeReadyCount = trades.filter((t) => loggedBeforeReadiness(t.createdAt, routine.readyAt)).length;
  // Trade list rows — one derivation for every trade's display state.
  const tradingReady = ready && !archived;
  const toRow = (t: (typeof trades)[number], carried: boolean): TradeListRow => {
    const f = lifecycleFacts[t.id];
    const closedMoment = f?.closedMoment ?? t.closedAt;
    const { lifecycle } = deriveLifecycleWithReview(
      {
        cancelled: t.reviewLifecycleStatus === "CANCELLED_NEVER_TRIGGERED",
        hasConfirmedPlan: f?.hasConfirmedPlan ?? t.plannedEntry != null,
        planLocked: f?.planLocked ?? false,
        hasActualEntry: t.actualEntry != null,
        exitedPercent: f?.exitedPercent ?? null,
        hasLegacyResult: t.actualEntry == null && t.actualRR != null,
        settled: t.performanceRisk?.settled === true,
        tradingReady,
      },
      {
        closedMoment: closedMoment ? new Date(closedMoment) : null,
        reviewedAt: t.reviewedAt ? new Date(t.reviewedAt) : null,
        answers: {
          tradeIntent: t.tradeIntent,
          adherenceAnswers: t.adherenceAnswers,
          wouldTakeAgain: t.wouldTakeAgain,
        },
      },
    );
    return { trade: t, carried, lifecycle };
  };
  const rows: TradeListRow[] = [
    ...carriedTrades.map((t) => toRow(t, true)),
    ...trades.map((t) => toRow(t, false)),
  ];
  // Phase 3 — "review needed" = the derived FINAL review is outstanding
  // (an interim or text-only review doesn't clear it).
  const reviewPendingCount = rows.filter((r) => !r.carried && r.lifecycle.state === "REVIEW_NEEDED").length;

  const analysisFor = (symbol: string) =>
    dailyAssetAnalyses.find((a) => a.assetSymbol === symbol.toUpperCase()) ?? null;
  const planContext = { lookingFor: todaysPlan.lookingFor, stayOutConditions: todaysPlan.stayOutConditions };
  const projectedRiskPercent = todaysRules?.performance.defaultRiskPercent ?? null;

  const [selectedTradeId, setSelectedTradeId] = useState<string | null>(null);
  const [requestedStage, setRequestedStage] = useState<{ tradeId: string; stage: TradeStageKey } | null>(null);
  const [quickIdea, setQuickIdea] = useState<QuickIdeaRequest | null>(null);
  const [showSetups, setShowSetups] = useState(false);
  // Close → "Review now" / "Open": jump straight to that trade's stage.
  function openTrade(tradeId: string, stage: TradeStageKey) {
    setActive("trade");
    setSelectedTradeId(tradeId);
    setRequestedStage({ tradeId, stage });
  }
  const nowMinutes = () => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  };
  function openQuickIdea(analysis: DailyAssetAnalysisDTO | null) {
    const d = ideaDefaults(
      analysis
        ? {
            assetSymbol: analysis.assetSymbol,
            activeStrategyId: analysis.activeStrategyId,
            finalBias: analysis.finalBias,
            htfBias: analysis.htfBias,
          }
        : null,
      { activeSessions: todaysPlan.activeSessions, sessionWindows, nowMinutes: nowMinutes() },
    );
    setQuickIdea({ defaults: d, assetLocked: analysis != null, key: Date.now() });
  }
  function takeOpportunity(o: OpportunityListItemDTO) {
    setQuickIdea({
      key: Date.now(),
      assetLocked: true,
      opportunityId: o.id,
      defaults: {
        assetSymbol: o.assetSymbol,
        strategyId: o.strategyId,
        // The direction was decided when the setup was spotted.
        direction: o.direction,
        directionFromFinalBias: false,
        session: ideaDefaults(null, {
          activeSessions: todaysPlan.activeSessions,
          sessionWindows,
          nowMinutes: nowMinutes(),
        }).session,
        selectedConfluences: o.confluenceLabels.map((c) => c.name),
      },
    });
  }

  const warnings = buildStatusWarnings({
    archived,
    ready,
    mandatoryRemaining,
    risk: limitState.risk,
    trades: limitState.trades,
    reviewPendingCount,
    // Only meaningful once readiness exists; before that ROUTINE_INCOMPLETE says it.
    loggedBeforeReadyCount: serverReady ? loggedBeforeReadyCount : 0,
    carriedOpenCount: carriedTrades.length,
  });
  const phase = deriveDayPhase(facts);
  const [refining, setRefining] = useState(false);
  const [saving, setSaving] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const ordered = orderRows(rows);
  const selected = ordered.find((r) => r.trade.id === selectedTradeId) ?? ordered[0];
  const requested = requestedStage?.tradeId === selected?.trade.id ? requestedStage?.stage : null;
  const tradeStep =
    requested && selected?.lifecycle.stages[requested].available ? requested : selected?.lifecycle.primaryStage;
  const step: Step =
    active === "close"
      ? refining
        ? "refine"
        : "summary"
      : active === "trade"
        ? tradeStep === "execution" || tradeStep === "review"
          ? tradeStep
          : "idea"
        : active;
  const index = steps.findIndex(([key]) => key === step);
  const [, , title, description] = steps[index];
  const openRows = ordered.filter((r) => r.lifecycle.state === "OPEN" || r.lifecycle.state === "PARTIALLY_CLOSED");
  const pendingReviews = ordered.filter((r) => r.lifecycle.state === "REVIEW_NEEDED");
  const reviewed = rows.filter((r) => r.lifecycle.state === "REVIEWED").length;
  const execution =
    openRows.find((r) => r === selected) ??
    openRows[0] ??
    ordered.find((r) => r.lifecycle.stages.execution.available && !r.lifecycle.closed) ??
    ordered.find((r) => r.lifecycle.stages.execution.available);
  const review =
    pendingReviews.find((r) => r === selected) ??
    pendingReviews[0] ??
    ordered.find((r) => r.lifecycle.stages.review.available);
  const recorded = !!closeDay && Object.values(closeDay.reflection).some((v) => v?.trim());
  const status: Record<Step, StepStatus> = {
    prepare: {
      done: ready,
      note: ready ? "Confirmed" : mandatoryRemaining ? mandatoryRemaining + " required" : "Confirm",
    },
    plan: {
      done: todaysPlan.planComplete,
      note: todaysPlan.planComplete ? "Plan set" : dailyAssetAnalyses.length + " markets",
    },
    idea: {
      locked: !ready && !archived && !rows.length ? "Confirm readiness before logging an idea" : undefined,
      done: trades.length > 0,
      note: trades.length
        ? trades.length + " logged"
        : ready && !archived
          ? "New idea"
          : rows.length
            ? "View list"
            : "No ideas",
    },
    execution: {
      locked: !execution
        ? rows.length
          ? "Confirm readiness or select a valid idea"
          : "Log a trade idea first"
        : undefined,
      done: usage.executedCount > 0 && !openRows.length,
      note: openRows.length ? openRows.length + " open" : usage.executedCount + " entered",
    },
    review: {
      locked: !review ? "Enter a trade before reviewing it" : undefined,
      done: !!reviewed && !pendingReviews.length && !openRows.length,
      note: pendingReviews.length ? pendingReviews.length + " pending" : reviewed + " reviewed",
    },
    summary: {
      done: archived,
      note: archived ? "Archived" : closeDay ? closeDay.performance.settled + " settled" : "Unavailable",
    },
    refine: { done: recorded, note: recorded ? "Notes saved" : "Reflection" },
  };
  function focusStage() {
    requestAnimationFrame(() => {
      const h = heading.current;
      h?.focus({ preventScroll: true });
      h?.scrollIntoView({ block: "start" });
    });
  }
  async function navigate(key: Step) {
    if (status[key].locked) {
      toast.info(status[key].locked);
      return;
    }
    if (saving) return;
    setSaving(true);
    try {
      if (!(await flushPendingAutosaves())) {
        toast.error("Resolve the unsaved changes before switching stages.");
        return;
      }
      if (key === "summary" || key === "refine") {
        setRefining(key === "refine");
        setActive("close");
      } else if (key === "prepare" || key === "plan") setActive(key);
      else {
        setShowSetups(false);
        const row =
          key === "execution"
            ? execution
            : key === "review"
              ? review
              : (ordered.find((r) => r.lifecycle.state === "IDEA" || r.lifecycle.state === "PLANNED") ?? selected);
        if (row) openTrade(row.trade.id, key);
        else setActive("trade");
      }
      focusStage();
    } finally {
      setSaving(false);
    }
  }
  const next: Step = archived
    ? "summary"
    : openRows.length
      ? "execution"
      : !ready
        ? "prepare"
        : pendingReviews.length
          ? "review"
          : !todaysPlan.planComplete
            ? "plan"
            : usage.pendingIdeaCount
              ? "execution"
              : usage.executedCount
                ? "summary"
                : "idea";
  const nextLabel: Record<Step, string> = {
    prepare: "Check readiness",
    plan: "Set today’s plan",
    idea: "Log trade idea",
    execution: openRows.length ? "Manage position" : "Check execution",
    review: "Review trade",
    summary: "View summary",
    refine: "Reflect",
  };
  const performance = closeDay?.performance;
  const risk = limits.riskLimitPercent;
  const [reopening, startReopen] = useTransition();
  function reopen() {
    startReopen(async () => {
      const r = await reopenDay(dayRef);
      if (!r.success) {
        toast.error(r.error);
        return;
      }
      toast.success("Day reopened.");
    });
  }

  return (
    <div className="desk-body">
      <header className="desk-overview">
        <div className="desk-banner">
          <svg viewBox="0 0 720 220" preserveAspectRatio="none" aria-hidden="true">
            {Array.from({ length: 52 }, (_, i) => (
              <path
                key={i}
                d={`M-20 ${162 + i * 1.5} C180 ${260 - i * 3}, 184 ${-120 + i * 6}, 360 ${72 + i * 3} S600 ${210 - i * 6}, 740 ${5 + i * 2}`}
              />
            ))}
          </svg>
          <div className="desk-intro">
            <span className="desk-label">
              <Sun size={14} /> {archived ? "Archived session" : "Live workspace"}
            </span>
            <h1>Today</h1>
            <p>{formatDateKeyLong(day.dateKey)}</p>
            {archived ? (
              <button className="desk-action" onClick={reopen} disabled={reopening}>
                <FlagOff size={15} />
                {reopening ? "Reopening…" : "Reopen day"}
              </button>
            ) : (
              <button
                className="desk-action"
                onClick={() => (next === "idea" && ready ? openQuickIdea(null) : navigate(next))}
              >
                {nextLabel[next]} <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
        <div className="desk-snapshot">
          <GlassSurface className="desk-reading">
            <span>Settled P&amp;L</span>
            <strong data-sign={performance?.settled ? Math.sign(performance.settledPnl) : undefined}>
              {performance?.settled ? formatSignedCurrency(performance.settledPnl) : "—"}
            </strong>
            <small>
              {!performance
                ? "Unavailable"
                : !performance.settled
                  ? "No settlements"
                  : `${performance.settled} settled`}{" "}
              · {openRows.length} open
            </small>
          </GlassSurface>
          <GlassSurface className="desk-reading" data-risk={limitState.risk}>
            <span>Risk used</span>
            <strong>
              {!usage.riskComplete && "≥ "}
              {fmtPercent(usage.riskUsedPercent)}%
            </strong>
            <small>
              {!usage.riskComplete && "Partial · "}
              {risk == null ? "No daily limit" : `${fmtPercent(risk)}% daily limit`}
            </small>
            {risk != null && risk > 0 && usage.riskComplete && (
              <progress
                aria-label="Daily risk consumed"
                max={risk}
                value={Math.min(usage.riskUsedPercent, risk)}
              />
            )}
          </GlassSurface>
        </div>
        <div className="desk-sessions">
          <MarketSessionsTimeline className="desk-clock" />
          <details className="desk-mobile-clock">
            <summary>Market sessions</summary>
            <MarketSessionsTimeline />
          </details>
        </div>
      </header>
      <WorkflowStages active={step} status={status} onSelect={navigate} />
      <div className="desk-heading">
        <div>
          <span className="desk-label">
            Stage {index + 1} of {steps.length} {saving ? " · Saving…" : ""}
          </span>
          <h2 tabIndex={-1} ref={heading}>
            {title}
          </h2>
          <p>{description}</p>
        </div>
        {limitState.overrideRequiredForNewTrade && !archived && (
          <strong role="alert">{warnings[0]?.message}</strong>
        )}
      </div>
      <DayStatusStrip
        phase={phase}
        usage={usage}
        limits={limits}
        limitState={limitState}
        warnings={warnings}
        sessionWindows={sessionWindows}
        activeSessions={todaysPlan.activeSessions}
      />

      {notice && preparation && (
        <PreparationBreakNotice
          notice={notice}
          todayKey={preparation.todayKey}
          onDismiss={() => dismissNotice(notice.recordId)}
          dismissing={dismissing}
        />
      )}

      <div className="desk-layout" data-phase={active}>
        <div className="desk-main">
          {active === "prepare" && (
            <PreSessionRoutineSection
              dateKey={day.dateKey}
              routine={routine}
              variant="v3"
              summary={
                preparation ? (
                  <PreparationSummary view={preparation} onCutoffPassed={() => router.refresh()} />
                ) : undefined
              }
              onMandatoryRemainingChange={onMandatoryRemainingChange}
              onReadyChange={(next) => {
                setOptimisticReady(next);
                awaitingReadinessFeedback.current = next && preparation != null;
                if (next) {
                  setActive(todaysPlan.planComplete ? "trade" : "plan");
                  focusStage();
                }
              }}
            />
          )}
          {active === "plan" && (
            <PlanPhase
              dateKey={day.dateKey}
              plan={todaysPlan}
              rules={todaysRules}
              analyses={dailyAssetAnalyses}
              strategies={data.tradeFormStrategies}
              tradeFormAccounts={data.tradeFormAccounts}
              sessionWindows={sessionWindows}
              ready={ready}
              readOnly={archived}
              onStartIdea={(analysis) => {
                setActive("trade");
                openQuickIdea(analysis);
              }}
              onContinue={(p) => {
                setActive(p);
                focusStage();
              }}
            />
          )}
          {active === "trade" && (
            <TradePhase
              ready={ready}
              archived={archived}
              dateKey={day.dateKey}
              rows={rows}
              lifecycleFacts={lifecycleFacts}
              routineReadyAt={routine.readyAt}
              selectedId={selectedTradeId}
              onSelect={(id) => {
                setSelectedTradeId(id);
                setRequestedStage(null);
              }}
              onStage={openTrade}
              requestedStage={requestedStage}
              onNewIdea={() => openQuickIdea(null)}
              onTakeOpportunity={takeOpportunity}
              onGoToPrepare={() => navigate("prepare")}
              strategies={data.tradeFormStrategies}
              analysisFor={analysisFor}
              plan={planContext}
              usage={usage}
              limits={limits}
              propFirmAccounts={data.propFirmAccounts}
              executionsByTradeId={data.executionsByTradeId}
              opportunities={data.opportunities}
              linkableTrades={data.linkableTrades}
              showSetups={showSetups}
              onShowSetupsChange={setShowSetups}
              analyses={dailyAssetAnalyses}
            />
          )}
          {active === "close" && closeDay && (
            <ClosePhase
              refining={refining}
              onRefine={() => navigate("refine")}
              data={closeDay}
              onOpenTrade={(id, stage) => {
                openTrade(id, stage);
                focusStage();
              }}
              onOpenSetups={() => {
                setActive("trade");
                setShowSetups(true);
                focusStage();
              }}
              onReopen={reopen}
              reopening={reopening}
            />
          )}
        </div>

        <aside className="desk-context">
          <section className="desk-brief">
            <h3>Session brief</h3>
            <dl>
              <div>
                <dt>Readiness</dt>
                <dd>{status.prepare.note}</dd>
              </div>
              <div>
                <dt>Trading plan</dt>
                <dd>{status.plan.note}</dd>
              </div>
              <div>
                <dt>Trade ideas</dt>
                <dd>{status.idea.note}</dd>
              </div>
              <div>
                <dt>Execution</dt>
                <dd>
                  {performance
                    ? `${performance.executed} executed · ${performance.open} open`
                    : status.execution.note}
                </dd>
              </div>
              <div>
                <dt>Review</dt>
                <dd>{status.review.note}</dd>
              </div>
            </dl>
            {!usage.riskComplete && <p>Some entry snapshots are missing. Risk shown is a lower bound.</p>}
            {pendingReviews.length > 0 && (
              <button onClick={() => navigate("review")}>
                {pendingReviews.length} awaiting review <ArrowRight size={14} />
              </button>
            )}
            {active !== "plan" && !archived && (
              <button onClick={() => navigate("plan")}>
                Review plan and limits <ArrowRight size={14} />
              </button>
            )}
          </section>
          <CarryForwardStrip
            lastSession={carryForward}
            commitments={reviewCommitments}
            todayKey={day.dateKey}
            commitmentDailyStates={commitmentDailyStates}
            commitmentAdherence={commitmentAdherence}
          />
        </aside>
      </div>
      <QuickIdeaSheet
        request={quickIdea}
        onClose={() => setQuickIdea(null)}
        onCreated={(tradeId, next) => {
          setQuickIdea(null);
          setActive("trade");
          setSelectedTradeId(tradeId);
          setRequestedStage({ tradeId, stage: next === "plan" ? "plan" : "idea" });
        }}
        dateKey={day.dateKey}
        strategies={data.tradeFormStrategies}
        assetOptions={dailyAssetAnalyses.map((a) => a.assetSymbol)}
        analysisFor={analysisFor}
        plan={planContext}
        usage={usage}
        limits={limits}
        projectedRiskPercent={projectedRiskPercent}
      />
    </div>
  );
}
