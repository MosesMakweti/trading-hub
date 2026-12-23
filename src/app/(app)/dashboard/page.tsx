import Link from "next/link";
import { Sparkles, Trophy } from "lucide-react";

import { requireUser } from "@/server/guards";
import { getDashboardData } from "@/server/services/dashboard.service";
import { getProgressSummary } from "@/server/services/goals.service";
import { formatDateKeyLong } from "@/lib/date";
import { presetToRangeForKey, type DateRangePreset } from "@/lib/date-ranges";
import { getTraderTodayKey } from "@/server/services/trader-time.service";
import { CommandBar, type UnreviewedTradeSummary } from "@/components/dashboard/command-bar";
import { KpiRow } from "@/components/dashboard/kpi-row";
import { CommandEquityCurve } from "@/components/dashboard/command-equity-curve";
import { TodayPanel } from "@/components/dashboard/today-panel";
import { MiniJournalCalendar } from "@/components/dashboard/mini-journal-calendar";
import { RecentTradesTable } from "@/components/dashboard/recent-trades-table";
import { PropFirmHealthCard } from "@/components/dashboard/prop-firm-health-card";
import { PerformanceAccountCard } from "@/components/dashboard/performance-account-card";
import { PrivacyModeProvider } from "@/components/dashboard/privacy-mode";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { DailyNoteEditor } from "@/components/journal/daily-note-editor";
import { LIVE_WORKSPACE, WorkspaceProvider } from "@/components/workspace/workspace-context";
import "@/components/dashboard/dashboard.css";
import { FadeIn } from "@/components/shared/motion";
import { ProgressRow } from "@/components/dashboard/progress-row";
import { CommandHero } from "@/components/dashboard/command-hero";

const RANGE_LABEL: Record<Exclude<DateRangePreset, "custom">, string> = {
  week: "last 7 days",
  month: "last 30 days",
  "3months": "last 90 days",
  year: "last 12 months",
  ytd: "year to date",
  all: "all time",
};

const VALID_PRESETS: Exclude<DateRangePreset, "custom">[] = ["week", "month", "3months", "year"];

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ range?: string; account?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;

  const preset: Exclude<DateRangePreset, "custom"> = VALID_PRESETS.includes(params.range as Exclude<DateRangePreset, "custom">)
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

  const recentReflections = data.recentTrades.filter((t) => t.psychPostTradeReflection || t.psychLessonsLearned).slice(0, 3);

  const strategyName = data.todayTrades[0]?.strategyNameSnapshot ?? null;

  return (
    <PrivacyModeProvider>
      <div className="dark dash-root">
        <FadeIn className="mx-auto max-w-[1540px] space-y-5">
          <header className="dash-header">
            <div>
              <h1>Dashboard</h1>
              <p>
                {user.name ? user.name + " · " : ""}
                {formatDateKeyLong(today)}
              </p>
            </div>
            <nav aria-label="Dashboard sections">
              <a href="#performance">Performance</a>
              <a href="#activity">Journal</a>
              <a href="#notes">Notes</a>
              <Link href={`/journal/${today}/trades/new`}>Log trade</Link>
              <Link href="/strategy-lab">Strategy Lab ↗</Link>
            </nav>
          </header>
          <CommandBar sessions={data.sessions} accounts={data.accounts} preset={preset} unreviewedTrades={unreviewedTrades} />

          <div className="dash-lead">
            <CommandHero
              todayKey={today}
              balance={data.analytics.trading.currentBalance}
              rangeNetPnl={data.analytics.trading.netPnl}
              previous={data.previousAnalytics.trading.netPnl}
              rangeLabel={RANGE_LABEL[preset]}
              dailyPnl={data.dailyPnl}
              account={data.accounts.find((a) => a.id === accountId)?.name ?? (accountId ? "Selected account" : "All accounts")}
            />
            <TodayPanel
              todayKey={today}
              prepCompletedAt={data.tradingDay?.prepCompletedAt ?? null}
              routineReadyAt={data.tradingDay?.routineReadyAt ?? null}
              strategyName={strategyName}
              risk={data.todayRisk}
            />
          </div>
          <section id="performance" className="scroll-mt-20">
            <div className="dash-section">
              <h2>Performance</h2>
              <Link href="/analytics">Full analytics ↗</Link>
            </div>
            <div className="dash-analysis">
              <CommandEquityCurve
                data={data.analytics.trading.equityCurve}
                startingBalance={data.analytics.trading.startingBalance}
                expectedVsActual={data.analytics.trading.expectedVsActualCurve}
              />
              <KpiRow analytics={data.analytics} previousAnalytics={data.previousAnalytics} />
            </div>
          </section>
          {progress && <ProgressRow goals={progress.goals} achievements={progress.achievements} />}

          <div id="activity" className="dash-section scroll-mt-20">
            <h2>Journal & accounts</h2>
            <Link href="/accounts">
              {data.accounts.length
                ? data.accounts.length + (data.accounts.length === 1 ? " linked account" : " linked accounts")
                : "Connect an account"}{" "}
              ↗
            </Link>
          </div>
          {/* The month calendar is naturally tall (a 6-week grid) — paired with
            the Performance + Prop-Firm cards stacked on the other side, which
            grow with account count, so the two sides track each other rather
            than one dwarfing the other. */}
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <MiniJournalCalendar days={data.dailyPerformance} />
            </div>
            <div className="space-y-4 lg:col-span-8">
              <PerformanceAccountCard
                currentBalance={data.analytics.trading.currentBalance}
                netPnl={data.analytics.trading.netPnl}
                winRate={data.analytics.trading.winRate}
                profitFactor={data.analytics.trading.profitFactor}
              />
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
            </div>
          </div>

          <section className="glass space-y-3 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-[15px] font-semibold text-foreground">
                <Trophy className="size-4" />
                Recent Trades
              </h2>
              <Link href="/trades-album" className="text-xs font-medium text-primary hover:underline">
                Full trade history →
              </Link>
            </div>
            {data.recentTrades.length ? (
              <RecentTradesTable trades={data.recentTrades} />
            ) : (
              <p className="py-3 text-sm text-muted-foreground">
                No trades logged yet.{" "}
                <Link className="text-primary" href="/today">
                  Start today’s session →
                </Link>
              </p>
            )}
          </section>

          <QuickActions />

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
        </FadeIn>
      </div>
    </PrivacyModeProvider>
  );
}
