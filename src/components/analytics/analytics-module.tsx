import {InstrumentLabel} from "@/components/brand/instrument-glyph";
import {
  CandlestickChart,
  Activity,
  TrendingUp,
  Wallet,
  Layers,
  Brain,
  CalendarDays,
  ClipboardList,
  Target,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { fmtR, tone as rTone } from "@/lib/analytics-format";
import { TradeCatalog } from "./trade-catalog";
import { AnalyticsHero } from "@/components/analytics/analytics-hero";
import { DateRangeFilter } from "@/components/analytics/date-range-filter";
import { AnalyticsFilterBar } from "@/components/analytics/analytics-filter-bar";
import { OutcomeProfile } from "@/components/analytics/outcome-profile";
import { EquityCurveChart } from "@/components/analytics/equity-curve-chart";
import { DrawdownChart } from "@/components/analytics/drawdown-chart";
import { ChartCard, ChartStat, ChartStatRow } from "@/components/viz/chart-card";
import { formatPct } from "@/components/viz/format";
import { DiscrepancyAnalytics } from "@/components/analytics/discrepancy-analytics";
import { OpportunityAnalytics } from "@/components/analytics/opportunity-analytics";
import { AdherenceAnalytics } from "@/components/analytics/adherence-analytics";
import { AnalyticsBreakdowns } from "@/components/analytics/analytics-breakdowns";
import { PsychologyAnalytics } from "@/components/analytics/psychology-analytics";
import { Heatmap } from "@/components/analytics/heatmap";
import { PropFirmsAnalyticsSection } from "@/components/analytics/prop-firms-analytics-section";
import { AnalyticsImprovementSection } from "@/components/analytics/analytics-improvement-section";
import { Card, GroupList, BehaviourLists, SampleTag } from "@/components/analytics/canonical-analytics-section";
import { EmptyState } from "@/components/shared/empty-state";

import { Reports, type Report } from "@/components/analytics/section-nav";
import type { AnalyticsFilterOptions, getAnalyticsData } from "@/server/services/analytics.service";
import type { PropFirmAnalyticsSummary } from "@/server/services/prop-firms-analytics.service";
import type {
  CanonicalAnalyticsSummary,
  CanonicalFilterOptionsDTO,
} from "@/server/services/analytics-canonical.service";
import type { DateRangePreset } from "@/lib/date-ranges";
import type { ImprovementAnalyticsDTO } from "@/types/edge-improvements";
import { LedgerRow, MetricLedger } from "@/components/viz/metric-ledger";

type Data = Awaited<ReturnType<typeof getAnalyticsData>>;
type TradingData = Data["trading"];
type PsychologyData = Data["psychology"];

const money = (n: number) =>
  n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const moneySigned = (n: number) => `${n >= 0 ? "+" : "−"}${money(Math.abs(n))}`;
const ratio = (v: number | null) => (v == null ? "—" : v.toFixed(2));
const toneOf = (n: number): "success" | "danger" | "neutral" => (n > 0 ? "success" : n < 0 ? "danger" : "neutral");

function SectionHeading({ title, hint, icon: Icon }: { title: string; hint?: string; icon?: LucideIcon }) {
  return (
    <div className="section-row border-b border-border/60 pb-2">
      <h2 className="flex items-center gap-2 text-xl font-semibold text-foreground">
        {Icon && <Icon className="size-[18px] text-primary" aria-hidden />}
        {title}
      </h2>
      {hint && <span className="text-xs text-muted-foreground">{hint.charAt(0).toUpperCase() + hint.slice(1)}</span>}
    </div>
  );
}

function MiniStat({ label, value, tone }: { label: string; value: string; tone?: "success" | "danger" }) {
  return (
    <div className="rounded-xl border border-border bg-background/40 p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div
        className={cn(
          "mt-0.5 text-base font-semibold tabular-nums",
          tone === "success" && "text-success",
          tone === "danger" && "text-danger",
        )}
      >
        {value}
      </div>
    </div>
  );
}

/**
 * The Analytics module — Traditorium's central trading-performance intelligence
 * center. Stage 10.5 (source-of-truth migration): the canonical, R-primary
 * dataset (analytics-canonical.service.ts) is now the ONE definition of
 * trader-performance analytics (Overview KPIs, the Performance Curve,
 * Strategy/Setup Type/Asset, Validation, Bias, Behaviour, Mood, weekday/
 * month/direction/session breakdowns). Genuine account/equity accounting —
 * realized $ balance, drawdown, Discrepancy Gap, Opportunity capture — stays
 * on the Performance-Account ledger (`trading`, from getAnalyticsData) under
 * its own clearly-labeled "Account Equity" section, never mixed into the
 * R-primary KPIs above it. There is no more separate "Realized R Analytics"
 * section — its widgets are redistributed into the sections below so the
 * page reads as one coherent Analytics experience.
 */
export function AnalyticsModule({
  preset,
  from,
  to,
  trading,
  psychology,
  filterOptions,
  propFirmAnalytics,
  canonical,
  hasR,
  hasPnl,
  canonicalFilterOptions,
  improvement,
}: {
  preset: DateRangePreset;
  from: string;
  to: string;
  trading: TradingData;
  psychology: PsychologyData;
  filterOptions: AnalyticsFilterOptions;
  propFirmAnalytics: PropFirmAnalyticsSummary;
  /** The canonical, R-primary dataset summary — source of truth for trader
   *  performance across the whole page (Stage 10.5). */
  canonical: CanonicalAnalyticsSummary;
  hasR: boolean;
  hasPnl: boolean;
  canonicalFilterOptions: CanonicalFilterOptionsDTO;
  /** Stage 19.1 — commitment adherence over time, weekly/monthly kept as
   *  separate series (never merged — §20). Independent of the date-range
   *  filters above; commitments have their own review periods. */
  improvement: { weekly: ImprovementAnalyticsDTO; monthly: ImprovementAnalyticsDTO };
}) {
  const d = trading;
  const c = canonical;
  const summary = d.counterfactual.summary;

  const reports: Report[] = [];
  const settledDays = new Set(d.drawdownCurve.slice(1).map((point) => point.dateKey));
  const hasRows = d.totalTrades > 0 || c.overview.totalExecutedTrades > 0;
  const firms = propFirmAnalytics;
  const hasFirms =
    firms.performanceByFirm.length > 0 || firms.stageFailureReasons.length > 0 || firms.paidPayoutsCount > 0;
  if (hasRows) {
    reports.push({
      title: "Overview",
      ids: ["section-equity-curve", "section-overview"],
      body: (
        <div key="section-equity-curve" className="report-stack">
          <section id="section-equity-curve" className="scroll-mt-24 space-y-3">
            <SectionHeading
              title="Performance progression"
              hint="R includes partial results · $ and % use the account sample"
              icon={TrendingUp}
            />
            <EquityCurveChart
              data={d.closedTrades ? d.equityCurve : []}
              rCurve={c.cumulativeRCurve}
              dollarCurve={d.closedTrades ? d.drawdownCurve : []}
              startingBalance={d.startingBalance}
            />
            <div className="grid report-side grid-cols-2 gap-3 sm:grid-cols-3">
              <MiniStat label="Starting balance" value={money(d.startingBalance)} />
              <MiniStat label="Account balance · all trades" value={money(d.currentBalance)} />
              <MiniStat
                label="Total realised R · including partials"
                value={fmtR(hasR ? c.overview.totalRealizedR : null)}
                tone={c.overview.totalRealizedR > 0 ? "success" : c.overview.totalRealizedR < 0 ? "danger" : undefined}
              />
            </div>
          </section>
          <section id="section-overview" className="scroll-mt-24 space-y-3">
            <SectionHeading
              title="Performance Overview"
              hint="Realised R includes partials · Win rate and expectancy use final results"
              icon={Activity}
            />

            {hasR && (
              <OutcomeProfile
                winRate={c.overview.winRate}
                totalRealizedR={c.overview.totalRealizedR}
                winning={c.overview.winningTrades}
                losing={c.overview.losingTrades}
                breakeven={c.overview.breakevenTrades}
                pending={c.overview.pendingTrades}
                averageWinnerR={c.overview.averageWinnerR}
                averageLoserR={c.overview.averageLoserR}
                expectancy={c.overview.expectancy}
                bestTradeR={c.overview.bestTradeR}
                worstTradeR={c.overview.worstTradeR}
              />
            )}

            {/* The overview's figures as four ledgers — related numbers read
                    together instead of as a wall of identical tiles. Every metric
                    the tile grid showed is still here. */}
            <div className="panel-grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4">
              <MetricLedger title="Result in R">
                <LedgerRow
                  label="Total realised R"
                  sub={hasPnl ? moneySigned(c.overview.totalPnl) : "—"}
                  value={fmtR(hasR ? c.overview.totalRealizedR : null)}
                  tone={rTone(c.overview.totalRealizedR)}
                  lead
                />
                <LedgerRow
                  label="Expectancy"
                  sub="per trade"
                  value={fmtR(c.overview.expectancy)}
                  tone={rTone(c.overview.expectancy)}
                />
                <LedgerRow label="Average win" value={fmtR(c.overview.averageWinnerR)} tone="success" />
                <LedgerRow label="Average loss" value={fmtR(c.overview.averageLoserR)} tone="danger" />
              </MetricLedger>
              <MetricLedger title="Consistency">
                <LedgerRow
                  label="Win rate"
                  sub={`${c.overview.finalizedTrades} settled trades`}
                  value={c.overview.winRate != null ? `${c.overview.winRate.toFixed(0)}%` : "—"}
                  lead
                />
                <LedgerRow label="Profit factor" value={ratio(c.overview.profitFactor)} />
                <LedgerRow
                  label="Longest win streak"
                  value={!c.overview.finalizedTrades ? "—" : String(c.overview.longestWinStreak)}
                  tone="success"
                />
                <LedgerRow
                  label="Longest loss streak"
                  value={!c.overview.finalizedTrades ? "—" : String(c.overview.longestLossStreak)}
                  tone="danger"
                />
              </MetricLedger>
              <MetricLedger title="Activity">
                <LedgerRow
                  label="Executed trades"
                  sub={`${c.overview.cancelledCount} cancelled`}
                  value={String(c.overview.totalExecutedTrades)}
                  lead
                />
                <LedgerRow label="Trades per day" sub="Account sample" value={d.averageTradesPerDay.toFixed(2)} />
                <LedgerRow
                  label="Override rate"
                  value={c.overview.overrideRate != null ? `${c.overview.overrideRate.toFixed(0)}%` : "—"}
                  tone={c.overview.overrideCount > 0 ? "danger" : "neutral"}
                />
              </MetricLedger>
              {/* PnL — secondary, monetary, from the Performance Account ledger. */}
              <MetricLedger title="Money" hint="Performance Account">
                <LedgerRow
                  label="Net P&L"
                  value={d.closedTrades ? moneySigned(d.netPnl) : "—"}
                  tone={toneOf(d.netPnl)}
                  lead
                />
                <LedgerRow label="Gross profit" value={d.closedTrades ? money(d.grossProfit) : "—"} tone="success" />
                <LedgerRow label="Gross loss" value={d.closedTrades ? money(d.grossLoss) : "—"} tone="danger" />
                <LedgerRow label="Largest win" value={d.winningTrades ? money(d.largestWin) : "—"} tone="success" />
                <LedgerRow label="Largest loss" value={d.losingTrades ? money(d.largestLoss) : "—"} tone="danger" />
              </MetricLedger>
            </div>
          </section>
        </div>
      ),
    });
    reports.push({
      title: "Drawdown",
      ids: ["section-drawdown"],
      body: (
        <div key="section-drawdown" className="report-stack">
          <section id="section-drawdown" className="scroll-mt-24 space-y-3">
            <SectionHeading
              title="Drawdown"
              hint="decline from the running peak — Performance Account only, never Prop Firm cashflows"
              icon={Wallet}
            />
            <ChartCard
              title="Underwater"
              icon={Wallet}
              headline={
                d.closedTrades
                  ? {
                      value: formatPct(-d.currentDrawdownPercent, 1),
                      tone: d.currentDrawdownPercent > 0 ? "loss" : "profit",
                      caption:
                        d.currentDrawdownPercent > 0
                          ? `below peak now · ${money(d.currentDrawdownAmount)}`
                          : "at the running peak",
                    }
                  : undefined
              }
              plotHeight={200}
              empty={d.drawdownCurve.length < 2 ? { title: "Settle a trade to measure drawdown" } : null}
              footer={
                <ChartStatRow>
                  <ChartStat
                    label="Max drawdown"
                    value={formatPct(-d.maxDrawdownPercent, 1)}
                    tone={d.maxDrawdownPercent > 0 ? "loss" : undefined}
                  />
                  <ChartStat label="Max drawdown ($)" value={money(d.maxDrawdownAmount)} />
                  <ChartStat
                    label="Current drawdown"
                    value={formatPct(-d.currentDrawdownPercent, 1)}
                    tone={d.currentDrawdownPercent > 0 ? "loss" : undefined}
                  />
                  <ChartStat label="Recovery factor" value={ratio(d.recoveryFactor)} hint="net P&L ÷ max drawdown" />
                </ChartStatRow>
              }
            >
              <DrawdownChart curve={d.drawdownCurve} />
            </ChartCard>
          </section>
        </div>
      ),
    });
    reports.push({
      title: "Strategy & assets",
      ids: ["section-strategy"],
      body: (
        <div key="section-strategy" className="report-stack">
          <section id="section-strategy" className="scroll-mt-24 space-y-3">
            <SectionHeading
              title="Strategy, Setup Type & Asset"
              hint="Historical strategy versions · R report filters"
              icon={Layers}
            />
            <ContributionSummary assets={c.byAsset} />
            <div className="grid gap-4 lg:grid-cols-2">
              <Card title="By strategy" hint="Ranked by realised R">
                <GroupList stats={c.byStrategy} emptyLabel="No strategy-linked trades in this range." />
              </Card>
              <Card title="By setup type" hint="Ranked by realised R">
                <GroupList stats={c.bySetupType} emptyLabel="No Setup Type used in this range." />
              </Card>
            </div>
            <Card title="By asset" hint="Ranked by realised R">
              <GroupList instruments stats={c.byAsset} emptyLabel="No trades in this range yet." />
            </Card>
          </section>
        </div>
      ),
    });
    reports.push({
      title: "Time & risk",
      ids: ["section-daily", "section-breakdowns"],
      body: (
        <div key="section-daily" className="report-stack">
          <section id="section-daily" className="scroll-mt-24 space-y-3">
            <SectionHeading
              title="Daily return"
              hint="Performance Account · Days with settlements"
              icon={CalendarDays}
            />
            <div className="glass panel report-calendar">
              <Heatmap
                points={d.dailyPercents
                  .filter((p) => settledDays.has(p.dateKey))
                  .map((p) => ({
                    dateKey: p.dateKey,
                    value: p.percent,
                    label: `${p.dateKey}: ${p.percent >= 0 ? "+" : ""}${p.percent.toFixed(2)}%`,
                  }))}
                scale="pnl"
              />
              {settledDays.size > 0 && (
                <div>
                  <h3 className="panel-title">Recent settlements</h3>
                  <ul>
                    {d.dailyPercents
                      .filter((p) => settledDays.has(p.dateKey))
                      .slice(-5)
                      .reverse()
                      .map((p) => (
                        <li key={p.dateKey}>
                          <a href={"/journal/" + p.dateKey}>{p.dateKey}</a>
                          <strong data-sign={Math.sign(p.percent)}>
                            {p.percent > 0 ? "+" : ""}
                            {p.percent.toFixed(2)}%
                          </strong>
                        </li>
                      ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
          <div id="section-breakdowns" className="scroll-mt-24">
            <AnalyticsBreakdowns trading={d} canonical={c} />
          </div>
        </div>
      ),
    });
    reports.push({
      title: "Execution",
      ids: ["section-discrepancy", "section-adherence"],
      body: (
        <div key="section-discrepancy" className="report-stack">
          <div id="section-discrepancy" className="scroll-mt-24 space-y-4">
            <DiscrepancyAnalytics
              curve={d.counterfactual.curve}
              summary={summary}
              avgStrategyAdherence={d.adherence.avgTradeQuality}
              avgRuleAdherence={d.ruleAdherenceAverage}
            />
            <Card
              title="Planned vs Actual"
              hint="a review aid, separate from the Discrepancy Engine above — a correctly-executed loss is normal variance, not a discrepancy"
            >
              {c.plannedVsActual.sampleSize === 0 ? (
                <p className="text-xs text-muted-foreground/60 italic">
                  No fully-closed trades with both a confirmed plan and a determined result yet.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="space-y-0.5">
                    <div className="text-[11px] text-muted-foreground">Avg planned R</div>
                    <div className="text-sm font-semibold tabular-nums">{fmtR(c.plannedVsActual.averagePlannedR)}</div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-[11px] text-muted-foreground">Avg realized R</div>
                    <div
                      className={cn(
                        "text-sm font-semibold tabular-nums",
                        rTone(c.plannedVsActual.averageRealizedR) === "success" ? "text-success" : "text-danger",
                      )}
                    >
                      {fmtR(c.plannedVsActual.averageRealizedR)}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-[11px] text-muted-foreground">Gap (realized − planned)</div>
                    <div
                      className={cn(
                        "text-sm font-semibold tabular-nums",
                        rTone(c.plannedVsActual.averageGap) === "success" ? "text-success" : "text-danger",
                      )}
                    >
                      {fmtR(c.plannedVsActual.averageGap)}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-[11px] text-muted-foreground">Met/exceeded plan</div>
                    <div className="text-sm font-semibold tabular-nums">
                      {c.plannedVsActual.meetOrExceedRate != null
                        ? `${c.plannedVsActual.meetOrExceedRate.toFixed(0)}%`
                        : "—"}
                    </div>
                  </div>
                </div>
              )}
            </Card>
            <Card
              title="Execution Quality"
              hint="describes differences, not mistakes — error/leakage classification lives in Discrepancy above"
            >
              {d.executionQuality.sampleSize === 0 ? (
                <p className="text-xs text-muted-foreground/60 italic">No trades with a confirmed plan yet.</p>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium">Plan-follow rate</span>
                    <div className="flex items-center gap-2">
                      <SampleTag count={d.executionQuality.sampleSize} />
                      <span className="font-semibold tabular-nums">
                        {d.executionQuality.planFollowRatePercent != null
                          ? `${d.executionQuality.planFollowRatePercent.toFixed(0)}%`
                          : "—"}
                      </span>
                    </div>
                  </div>
                  {d.executionQuality.byCause.length === 0 ? (
                    <p className="text-xs text-muted-foreground/60 italic">
                      No material entry, exit or risk deviations recorded in this sample.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      <span className="text-[11px] font-medium text-muted-foreground uppercase">
                        Where plans differed (by cause)
                      </span>
                      {d.executionQuality.byCause.map((c) => (
                        <div key={c.cause} className="flex items-center justify-between gap-2 text-xs">
                          <span>{c.label}</span>
                          <span className="tabular-nums text-muted-foreground">
                            {c.occurrences}× · avg {fmtR(c.avgCostR)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </Card>
          </div>
          <div id="section-adherence" className="scroll-mt-24 space-y-4">
            <AdherenceAnalytics data={d.adherence} />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Card title="Validated vs Overridden">
                <GroupList stats={c.byValidationState} emptyLabel="No Setup Type used in this range." />
                {c.byOverrideReason.length > 0 && (
                  <div className="mt-3 space-y-2 border-t border-border pt-3">
                    <span className="text-[11px] font-medium text-muted-foreground uppercase">By override reason</span>
                    <GroupList stats={c.byOverrideReason} emptyLabel="No overrides." />
                  </div>
                )}
              </Card>
              <Card title="Daily Bias Alignment" hint="observational — alignment isn't inherently correct">
                <GroupList stats={c.byBiasAlignment} emptyLabel="No daily-bias data in this range." />
              </Card>
            </div>
          </div>
        </div>
      ),
    });
    reports.push({
      title: "Behaviour",
      ids: ["section-behavioral"],
      body: (
        <div key="section-behavioral" className="report-stack">
          <section id="section-behavioral" className="scroll-mt-24 space-y-4">
            <SectionHeading
              title="Behavioral Analytics"
              hint="Account psychology and R breakdowns · Associations only"
              icon={Brain}
            />
            <PsychologyAnalytics data={psychology} />
            <Card
              title="Behaviour Label Performance"
              hint="what behaviours co-occur with the biggest R gains/costs — correlation, not causation"
            >
              <BehaviourLists stats={c.byBehaviourLabel} />
            </Card>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Card title="Pre-Trade Mood Performance">
                <GroupList stats={c.byMoodTag} emptyLabel="No mood tags recorded in this range." />
              </Card>
              <Card title="Mood Intensity vs Performance" hint="1 (low) – 5 (high)">
                <GroupList stats={c.byMoodIntensity} emptyLabel="No mood intensity recorded." />
              </Card>
            </div>
          </section>
        </div>
      ),
    });
  } else {
    reports.push({
      title: "Overview",
      ids: ["section-overview"],
      body: (
        <div id="section-overview">
          <EmptyState
            icon={CandlestickChart}
            title="No matching trades"
            description="Check the date range and active filters, or log a trade in the Journal."
          />
        </div>
      ),
    });
  }
  reports.push({
    title: "Opportunities",
    ids: ["section-opportunity"],
    body: (
      <div key="section-opportunity" className="report-stack">
        <section id="section-opportunity" className="scroll-mt-24 space-y-3">
          <SectionHeading
            title="Opportunity & Edge Capture"
            hint="Date range only · Tracked opportunities"
            icon={Target}
          />
          <OpportunityAnalytics data={d.opportunity} />
        </section>
      </div>
    ),
  });
  reports.push({
    title: "Improvement",
    ids: ["section-improvement"],
    body: (
      <div key="section-improvement" className="report-stack">
        <section id="section-improvement" className="scroll-mt-24 space-y-3">
          <SectionHeading
            title="Improvement"
            hint="Independent weekly and monthly review periods"
            icon={ClipboardList}
          />
          <AnalyticsImprovementSection weekly={improvement.weekly} monthly={improvement.monthly} />
        </section>
      </div>
    ),
  });

  if (hasFirms)
    reports.push({
      title: "Prop firms",
      ids: ["section-firms"],
      body: (
        <div id="section-firms">
          <p className="report-note">Date range only · Separate firm executions and payouts</p>
          <PropFirmsAnalyticsSection data={firms} />
        </div>
      ),
    });
  reports.unshift({
    title: "Trades",
    ids: ["section-trades"],
    body: <TradeCatalog key="catalog" rows={d.catalog}><AnalyticsFilterBar options={filterOptions} canonicalOptions={canonicalFilterOptions} /></TradeCatalog>,
  });
  return (
    <Reports
      reports={reports}
      range={preset === "all" ? "All history · through " + to : from + " – " + to}
      dateControl={<DateRangeFilter key="dates" preset={preset} from={from} to={to} />}
      controls={
        <section key="controls" aria-label="Analysis controls" className="report-controls">
          <AnalyticsFilterBar options={filterOptions} canonicalOptions={canonicalFilterOptions} />
        </section>
      }
      hero={<AnalyticsHero key="hero" overview={c.overview} trading={d} hasR={hasR} />}
    />
  );
}

// The canonical service already ranks instruments by total realised R.
function ContributionSummary({ assets }: { assets: CanonicalAnalyticsSummary["byAsset"] }) {
  const measured = assets.filter((a) => a.finalizedCount > 0);
  if (measured.length < 2)
    return <p className="report-note">Settle trades in at least two instruments to compare their contributions.</p>;
  const first = measured[0],
    last = measured[measured.length - 1];
  if (first.totalR === last.totalR)
    return <p className="report-note">All instruments with settled trades have the same realised R.</p>;
  return (
    <div className="report-contributions panel-grid sm:grid-cols-2">
      {[first, last].map((row, i) => (
        <div className="glass panel" key={row.key}>
          <span>{i === 0 ? "Highest" : "Lowest"} instrument total</span>
          <div className="section-row">
            <h3><InstrumentLabel symbol={row.label}/></h3>
            <strong data-sign={Math.sign(row.totalR)}>{fmtR(row.totalR)}</strong>
          </div>
          <p>
            {row.count} executed · <SampleTag count={row.finalizedCount} /> finalised
          </p>
        </div>
      ))}
    </div>
  );
}
