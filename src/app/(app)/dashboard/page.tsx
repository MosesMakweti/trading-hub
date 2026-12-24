import Link from "next/link";
import { Sparkles, History, ArrowUpRight } from "lucide-react";

import { requireUser } from "@/server/guards";
import { getDashboardData } from "@/server/services/dashboard.service";
import { getProgressSummary } from "@/server/services/goals.service";
import { formatDateKeyLong } from "@/lib/date";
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
import { LedgerSummary } from "@/components/dashboard/command-hero";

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
    .filter((t) => t.reviewedAt == null)
    .map((t) => ({ id: t.id, dateKey: today, assetSymbol: t.assetSymbol }));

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

  return (
    <PrivacyModeProvider>
      <div className="dash-root">
        <FadeIn className="dash-frame">
          <header className="dash-header">
            <div>
              <h1>Dashboard</h1>
              <p>
                {user.name ? "Welcome, " + user.name + " · " : ""}
                {formatDateKeyLong(today)}
              </p>
            </div>
            <DayTools sessions={data.sessions} unreviewedTrades={unreviewedTrades} />
          </header>
          <TodayPanel data={data} reviews={unreviewedTrades.length} />
          <section id="performance" aria-label="Performance">
            <div className="dash-section">
              <h2>Performance</h2>
              <CommandBar accounts={data.accounts} preset={preset} />
            </div>
            <div className="dash-summary">
              <div>
                <span>Net P&amp;L · {scope}</span>
                <strong className="money dash-amount" data-sign={Math.sign(t.netPnl)}>
                  {t.closedTrades ? money(t.netPnl) : "—"}
                </strong>
                {t.closedTrades > 0 && previous.closedTrades > 0 && (
                  <small>
                    <span className="money">{money(t.netPnl - previous.netPnl)}</span> vs previous period
                  </small>
                )}
              </div>
              <div>
                <span>Selected period</span>
                <b>{formatDateRange(from, to)}</b>
                <small>
                  {t.totalTrades} recorded · {t.closedTrades} settled
                </small>
              </div>
              <Link href="/accounts">
                <span>Virtual balance · all accounts</span>
                <b className="money">{money(t.currentBalance)}</b>
                <small>Performance Account ↗</small>
              </Link>
              <Link href={"/analytics?" + query.toString()}>
                Full analytics <ArrowUpRight size={15} />
              </Link>
            </div>
            <div className="dash-analysis" data-empty={!t.totalTrades && !t.opportunity.hasData}>
              <CommandEquityCurve
                data={t.closedTrades ? t.equityCurve : []}
                startingBalance={t.startingBalance}
                expectedVsActual={t.expectedVsActualCurve}
              />
              <KpiRow analytics={data.analytics} previousAnalytics={data.previousAnalytics} />
            </div>
            {accountId && t.opportunity.hasData && (
              <p className="mt-2 text-xs text-muted-foreground">
                Avoidable discrepancy includes missed opportunities across accounts.
              </p>
            )}
          </section>
          <div id="activity" className="dash-section">
            <h2>Journal activity</h2>
            <span>All accounts</span>
          </div>
          <div className="dash-activity">
            <div className="space-y-4 min-w-0">
              <LedgerSummary todayKey={today} dailyPnl={data.dailyPnl} days={data.dailyPerformance} />
              {t.opportunity.hasData && (
                <section className="glass space-y-2 p-4 text-sm">
                  <div className="dash-section">
                    <h3>Opportunities</h3>
                    <Link href={`/analytics?range=${preset}`}>Explore ↗</Link>
                  </div>
                  <small>All accounts · {formatDateRange(from, to)}</small>
                  <p>
                    {t.opportunity.summary.validOpportunities} valid setups · {t.opportunity.summary.executed} executed
                    · {t.opportunity.summary.missed} missed
                  </p>
                </section>
              )}
              <section className="glass p-4 space-y-3">
                <div className="dash-section">
                  <h3 className="flex gap-2 items-center">
                    <History size={16} />
                    Recent trades
                  </h3>
                  <Link href="/trades-album">Trades Album ↗</Link>
                </div>
                {data.recentTrades.length ? (
                  <RecentTradesTable trades={data.recentTrades} />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No trades logged yet. <Link href="/today">Open Today ↗</Link>
                  </p>
                )}
                <Link className="inline-block text-sm" href={`/journal/${today}/trades/new`}>
                  Log a trade for {today} ↗
                </Link>
              </section>
            </div>
            <MiniJournalCalendar days={data.dailyPerformance} />
          </div>
          <section id="notes" className="glass space-y-3 rounded-xl p-4 scroll-mt-20">
            <h2 className="text-[15px] font-semibold text-foreground">Today&apos;s Notes</h2>
            {/* The Dashboard's quick note is the LIVE Journal's note for today. */}
            <WorkspaceProvider value={LIVE_WORKSPACE}>
              <DailyNoteEditor dateKey={today} initialContent={data.todayNote?.content ?? null} />
            </WorkspaceProvider>
          </section>

          {recentReflections.length > 0 && (
            <section className="space-y-3">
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
                      <span className="font-medium text-foreground">{t.assetSymbol}</span>
                      <span className="tabular-nums">{t.tradeDate.toISOString().slice(0, 10)}</span>
                    </div>
                    <p className="line-clamp-2">{t.psychPostTradeReflection || t.psychLessonsLearned}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <div className="dash-section">
            <h2>Accounts</h2>
            <Link href="/accounts">
              {data.accounts.length ? data.accounts.length + " linked · Manage" : "Connect an account"} ↗
            </Link>
          </div>
          {data.propFirmHealth.length === 0 ? (
            <div className="glass flex items-center rounded-lg p-3 text-xs text-muted-foreground">
              No active prop-firm accounts.{" "}
              <Link href="/prop-firms" className="ml-1 font-medium text-primary hover:underline">
                Add one →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {data.propFirmHealth.map((summary) => (
                <PropFirmHealthCard key={summary.accountId} summary={summary} />
              ))}
            </div>
          )}

          <div className="dash-section">
            <h2>Trader development</h2>
            <Link href="/discipline">Discipline ↗</Link>
          </div>
          {progress ? (
            <ProgressRow goals={progress.goals} achievements={progress.achievements} />
          ) : (
            <p role="status">
              Progress unavailable. <Link href="/goals">View goals</Link>
            </p>
          )}
        </FadeIn>
      </div>
    </PrivacyModeProvider>
  );
}
