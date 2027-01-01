import { LedgerFocus, PerformanceBand } from "@/components/analytics/performance-band";
import { InstrumentLabel } from "@/components/brand/instrument-glyph";
import Link from "next/link";
import { Sparkles, History, ArrowUpRight } from "lucide-react";

import { requireUser } from "@/server/guards";
import { getDashboardData } from "@/server/services/dashboard.service";
import { getProgressSummary } from "@/server/services/goals.service";
import { formatDateKeyLong, minutesToTimeString } from "@/lib/date";
import { presetToRangeForKey, type DateRangePreset } from "@/lib/date-ranges";
import { getTraderTodayKey } from "@/server/services/trader-time.service";
import { CommandBar, DayTools, type UnreviewedTradeSummary } from "@/components/dashboard/command-bar";
import { KpiRow } from "@/components/dashboard/kpi-row";
import { CommandEquityCurve } from "@/components/dashboard/command-equity-curve";
import { TodayPanel } from "@/components/dashboard/today-panel";
import { MiniJournalCalendar } from "@/components/dashboard/mini-journal-calendar";
import { RecentTradesTable } from "@/components/dashboard/recent-trades-table";
import { PropFirmHealthCard } from "@/components/dashboard/prop-firm-health-card";

import { PrivacyModeProvider } from "@/components/dashboard/privacy-mode";
import { formatDateRange } from "@/components/viz/format";
import { DailyNoteEditor } from "@/components/journal/daily-note-editor";
import { LIVE_WORKSPACE, WorkspaceProvider } from "@/components/workspace/workspace-context";
import "@/components/dashboard/dashboard.css";
import { FadeIn } from "@/components/shared/motion";
import { ProgressRow } from "@/components/dashboard/progress-row";
import { PerformanceOverview } from "@/components/dashboard/performance-overview";
import { GlassSurface } from "@/components/ui/glass";

const VALID_PRESETS: Exclude<DateRangePreset, "custom">[] = ["week", "month", "3months", "year"];

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; account?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;

  const preset: Exclude<DateRangePreset, "custom"> = VALID_PRESETS.includes(
    params.range as Exclude<DateRangePreset, "custom">,
  )
    ? (params.range as Exclude<DateRangePreset, "custom">)
    : "month";
  const { from, to } = presetToRangeForKey(preset, await getTraderTodayKey(user.id));
  const accountId = params.account || undefined;

  const [data, progress] = await Promise.all([
    getDashboardData(user.id, { from, to, accountId }),
    // Goals & achievements must never take the Dashboard down with them.
    getProgressSummary(user.id).catch((e) => {
      console.error("[dashboard] progress summary failed", e);
      return null;
    }),
  ]);
  const today = data.todayKey;

  const unreviewedTrades: UnreviewedTradeSummary[] = data.todayTrades
    .filter((t) => data.tradeStates[t.id] === "REVIEW_NEEDED")
    .map((t) => ({
      id: t.id,
      dateKey: today,
      assetSymbol: t.assetSymbol,
      direction: t.direction === "LONG" ? "Long" : "Short",
      time: minutesToTimeString(t.executionMinutes),
    }));

  const recentReflections = data.recentTrades
    .filter((t) => t.psychPostTradeReflection || t.psychLessonsLearned)
    .slice(0, 3);

  const t = data.analytics.trading;
  const previous = data.previousAnalytics.trading;
  const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
  const scope =
    data.accounts.find((a) => a.id === accountId)?.name ?? (accountId ? "Selected account" : "All accounts");
  const query = new URLSearchParams({ range: preset });
  if (accountId) query.set("account", accountId);

  const firstUse = !data.recentTrades.length && !t.totalTrades && !accountId && !t.opportunity.hasData;
  const change = t.equityCurve.at(-1)?.cumulativeCompounding;
  const dayResult = data.dailyPerformance.find((d) => d.dateKey === today);
  return (
    <PrivacyModeProvider>
      <div className="dash-root">
        <FadeIn className="dash-frame">
          <header className="dash-header">
            <div>
              <span className="workspace-kicker">Dashboard</span>
              <h1>{user.name ? "Welcome, " + user.name : "Welcome back"}</h1>
              <p>
                {formatDateKeyLong(today)}
              </p>
            </div>
            <DayTools sessions={data.sessions} unreviewedTrades={unreviewedTrades} />
          </header>
          {!firstUse && (
            <div className="day-result glass">
              <span>Today · All accounts</span>
              {dayResult?.settledPnl != null && dayResult.settledCount > 0 ? (
                <b className="money">{dayResult.settledPnl > 0 ? "+" : ""}{money(dayResult.settledPnl)}</b>
              ) : (
                <span>{data.todayTrades.length ? "No settlement" : "No trades"}</span>
              )}
              <Link href="/today">Today →</Link>
            </div>
          )}
          {firstUse && (
            <section className="dash-start glass p-5">
              <h2>Build your trading workspace</h2>
              <p>Start with your setup, then record your first execution.</p>
              <div>
                <Link href="/strategy-lab">Strategy Lab →</Link>
                <Link href="/today">Routine and risk →</Link>
                <Link href={`/journal/${today}/trades/new`}>Log first trade →</Link>
              </div>
            </section>
          )}
          <section className="dash-group" id="performance" aria-label="Performance">
            <div className="dash-section section-row">
              <div><h2>Performance</h2><small>{scope} · {formatDateRange(from, to)}</small></div>
              <CommandBar accounts={data.accounts} preset={preset} />
            </div>
            <PerformanceOverview data={data} />
          </section>
          <GlassSurface variant="solid" role="region" aria-label="Recent trades" className="dash-recent space-y-3" hidden={firstUse}>
            <div className="dash-section section-row">
              <h3 className="flex gap-2 items-center">
                <History size={16} />
                Recent trades · All accounts
              </h3>
              <Link href="/trades-album">
                Trades Album <ArrowUpRight className="inline" aria-hidden size={14} />
              </Link>
            </div>
            {data.recentTrades.length ? (
              <RecentTradesTable states={data.tradeStates} trades={data.recentTrades} />
            ) : (
              <p className="text-sm text-muted-foreground">
                No trades logged yet.{" "}
                <Link href="/today">
                  Open Today <ArrowUpRight className="inline" aria-hidden size={14} />
                </Link>
              </p>
            )}
            <Link className="inline-block text-sm" href={`/journal/${today}/trades/new`}>
              Log a trade for {today} <ArrowUpRight className="inline" aria-hidden size={14} />
            </Link>
          </GlassSurface>
          <section className="dash-group" aria-label="Detailed performance">
            <div className="dash-section section-row"><h2>Performance details</h2><span>{scope} · {formatDateRange(from, to)}</span></div>
            {!firstUse && (
              <div className="space-y-3" key={query.toString()}>
                <details className="space-y-3">
                  <summary className="cursor-pointer text-sm font-semibold">Settlement breakdown</summary>
                  <LedgerFocus label={"Net P&L · " + scope + " · " + formatDateRange(from, to)} ledger={t}>
                    {t.closedTrades > 0 && previous.closedTrades > 0 && (
                      <small>
                        <span className="money">{money(t.netPnl - previous.netPnl)}</span> vs previous period
                      </small>
                    )}
                  </LedgerFocus>
                  <PerformanceBand
                    ledger={t}
                    rate={t.winRate}
                    wins={data.finalizedOverview.winningTrades}
                    losses={data.finalizedOverview.losingTrades}
                    flat={data.finalizedOverview.breakevenTrades}
                    winner={data.finalizedOverview.averageWinnerR}
                    loser={data.finalizedOverview.averageLoserR}
                    factor={t.profitFactor}
                  />
                </details>
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground [&>div]:grid [&>a]:grid [&_b]:text-foreground [&_b]:text-base">
                  <div>
                    <span>Return · {scope}</span>
                    <b>
                      {t.closedTrades && change != null
                        ? (change > 0 ? "+" : "") + change.toFixed(2) + "%"
                        : "Unavailable"}
                    </b>
                    <small>{formatDateRange(from, to)}</small>
                    <small>
                      {t.totalTrades} recorded · {t.closedTrades} settled
                    </small>
                  </div>
                  <Link href="/accounts">
                    <span>Virtual balance · All accounts</span>
                    <b className="money">{money(t.currentBalance)}</b>
                    <small>
                      Performance Account <ArrowUpRight className="inline" aria-hidden size={14} />
                    </small>
                  </Link>
                  <Link href={"/analytics?" + query.toString()}>
                    Full analytics <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>
            )}
            {firstUse && <Link href={"/analytics?" + query.toString()}>Explore analytics →</Link>}
            {!firstUse && (
              <div className="dash-analysis" data-empty={!t.totalTrades && !t.opportunity.hasData}>
                <CommandEquityCurve
                  data={t.closedTrades ? t.equityCurve : []}
                  startingBalance={t.startingBalance}
                  series={t.rSeries}
                />
                {(t.totalTrades > 0 || t.opportunity.hasData) && (
                  <KpiRow analytics={data.analytics} previousAnalytics={data.previousAnalytics} />
                )}
              </div>
            )}
            {accountId && t.opportunity.hasData && (
              <p className="mt-2 text-xs text-muted-foreground">
                Avoidable discrepancy includes missed opportunities across accounts.
              </p>
            )}
          </section>
          <section className="dash-group" aria-labelledby="activity">
            <div id="activity" className="dash-section section-row">
              <h2>Journal activity</h2>
              <span>All accounts</span>
            </div>
            <div className="dash-activity">
              <div className="space-y-4 min-w-0">
                <TodayPanel data={data} reviews={unreviewedTrades.length} reviewId={unreviewedTrades[0]?.id} />
                {t.opportunity.hasData && (
                  <section className="glass space-y-2 p-4 text-sm">
                    <div className="dash-section section-row">
                      <h3>Opportunities</h3>
                      <Link href={`/analytics?range=${preset}`}>
                        Explore <ArrowUpRight className="inline" aria-hidden size={14} />
                      </Link>
                    </div>
                    <small>All accounts · {formatDateRange(from, to)}</small>
                    <p>
                      {t.opportunity.summary.validOpportunities} valid setups · {t.opportunity.summary.executed}{" "}
                      executed · {t.opportunity.summary.missed} missed
                    </p>
                  </section>
                )}
              </div>
              <MiniJournalCalendar days={data.dailyPerformance} />
            </div>
          </section>
          <section id="notes" className="glass panel space-y-3  scroll-mt-20">
            <div className="dash-section section-row">
              <h2>Today’s notes</h2>
              <Link href={"/journal/" + today}>Full journal →</Link>
            </div>
            <p className="text-sm text-muted-foreground">
              {data.todayTrades.length
                ? "What would you repeat or change next session?"
                : "Which market conditions are you waiting for?"}
            </p>
            {/* The Dashboard's quick note is the LIVE Journal's note for today. */}
            <WorkspaceProvider value={LIVE_WORKSPACE}>
              <DailyNoteEditor dateKey={today} initialContent={data.todayNote?.content ?? null} />
            </WorkspaceProvider>
          </section>

          {recentReflections.length > 0 && (
            <section className="dash-group">
              <h2 className="flex items-center gap-1.5 text-[15px] font-semibold text-foreground">
                <Sparkles className="size-4" />
                Recent Psychology Notes
              </h2>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {recentReflections.map((t) => (
                  <Link
                    key={t.id}
                    href={`/journal/${t.tradeDate.toISOString().slice(0, 10)}`}
                    className="glass block rounded-lg p-3 text-sm transition-all hover:-translate-y-0.5 hover:shadow-elevated"
                  >
                    <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        <InstrumentLabel symbol={t.assetSymbol} />
                      </span>
                      <span className="tabular-nums">{t.tradeDate.toISOString().slice(0, 10)}</span>
                    </div>
                    <p className="line-clamp-2">{t.psychPostTradeReflection || t.psychLessonsLearned}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="dash-group" aria-label="Accounts">
            <div className="dash-section section-row">
              <h2>Accounts</h2>
              <Link href="/accounts">
                {data.accounts.length ? data.accounts.length + " linked · Manage" : "Connect an account"}{" "}
                <ArrowUpRight className="inline" aria-hidden size={14} />
              </Link>
            </div>
            {data.propFirmHealth.length === 0 ? (
              <div className="glass flex items-center rounded-lg p-3 text-xs text-muted-foreground">
                Track prop-firm limits and targets.{" "}
                <Link href="/prop-firms" className="ml-1 font-medium text-primary hover:underline">
                  Add one →
                </Link>
              </div>
            ) : (
              <div className="panel-grid grid-cols-1 sm:grid-cols-2">
                {data.propFirmHealth.map((summary) => (
                  <PropFirmHealthCard key={summary.accountId} summary={summary} />
                ))}
              </div>
            )}
          </section>
          <section className="dash-group" aria-label="Trader development">
            <div className="dash-section section-row">
              <h2>Trader development</h2>
              <Link href="/discipline">
                Discipline <ArrowUpRight className="inline" aria-hidden size={14} />
              </Link>
            </div>
            {progress ? (
              <ProgressRow goals={progress.goals} achievements={progress.achievements} />
            ) : (
              <p role="status">
                Progress unavailable. <Link href="/goals">View goals</Link>
              </p>
            )}
          </section>
        </FadeIn>
      </div>
    </PrivacyModeProvider>
  );
}
