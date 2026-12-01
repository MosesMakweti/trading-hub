import { CandlestickChart, Activity, TrendingUp, Wallet, Layers, Brain, CalendarDays, ClipboardList, Target, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { fmtR, fmtUsd, tone as rTone } from "@/lib/analytics-format";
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
import { StaggerList, StaggerItem } from "@/components/shared/motion";
import { SectionNav } from "@/components/analytics/section-nav";
import type {
  AnalyticsFilterOptions,
  getAnalyticsData,
} from "@/server/services/analytics.service";
import type { PropFirmAnalyticsSummary } from "@/server/services/prop-firms-analytics.service";
import type {
  CanonicalAnalyticsSummary,
  CanonicalFilterOptionsDTO,
} from "@/server/services/analytics-canonical.service";
import type { DateRangePreset } from "@/lib/date-ranges";
import type { ImprovementAnalyticsDTO } from "@/types/edge-improvements";

type Data = Awaited<ReturnType<typeof getAnalyticsData>>;
type TradingData = Data["trading"];
type PsychologyData = Data["psychology"];

const money = (n: number) =>
  n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const moneySigned = (n: number) => `${n >= 0 ? "+" : "−"}${money(Math.abs(n))}`;
const ratio = (v: number | null) => (v == null ? "—" : v.toFixed(2));
const toneOf = (n: number): "success" | "danger" | "neutral" =>
  n > 0 ? "success" : n < 0 ? "danger" : "neutral";

function SectionHeading({
  title,
  hint,
  icon: Icon,
}: {
  title: string;
  hint?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-border/60 pb-2">
      <h2 className="flex items-center gap-2 text-xl font-semibold text-foreground">
        {Icon && <Icon className="size-[18px] text-primary" aria-hidden />}
        {title}
      </h2>
      {hint && <span className="text-xs text-muted-foreground">{hint.charAt(0).toUpperCase() + hint.slice(1)}</span>}
    </div>
  );
}

function MetricLedger({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="glass rounded-2xl p-4" aria-label={title}>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h3 className="text-[15px] font-semibold">{title}</h3>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      <dl className="divide-y divide-border/60">{children}</dl>
    </section>
  );
}

function LedgerRow({
  label,
  sub,
  value,
  tone = "neutral",
  lead = false,
}: {
  label: string;
  sub?: string;
  value: string;
  tone?: "success" | "danger" | "neutral";
  /** The ledger's headline row: a larger figure. */
  lead?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2">
      <dt className="min-w-0">
        <span className="text-sm text-muted-foreground">{label}</span>
        {sub && <span className="block text-xs text-muted-foreground/70">{sub}</span>}
      </dt>
      <dd
        className={cn(
          "figure shrink-0",
          lead ? "text-[1.6rem]" : "text-base",
          tone === "success" && "text-success",
          tone === "danger" && "text-danger",
        )}
      >
        {value}
      </dd>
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
  canonicalFilterOptions: CanonicalFilterOptionsDTO;
  /** Stage 19.1 — commitment adherence over time, weekly/monthly kept as
   *  separate series (never merged — §20). Independent of the date-range
   *  filters above; commitments have their own review periods. */
  improvement: { weekly: ImprovementAnalyticsDTO; monthly: ImprovementAnalyticsDTO };
}) {
  const d = trading;
  const c = canonical;
  const summary = d.counterfactual.summary;

  return (
    <div className="space-y-8">
      <AnalyticsHero overview={c.overview} rangeLabel={`${from} → ${to}`} />

      {/* Control deck: range + filters sit together, directly under the hero,
          so every comparison is driven from one place. */}
      <div className="glass sticky top-16 z-[5] space-y-3 rounded-xl p-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-semibold text-primary">Analysis controls</div>
          <DateRangeFilter preset={preset} from={from} to={to} />
        </div>
        <AnalyticsFilterBar options={filterOptions} canonicalOptions={canonicalFilterOptions} />
      </div>

      <StaggerList className="space-y-8">
        {/* Prop Firms module (System B) — a separate data source from the
            Performance Account below, so it renders even when there are no
            closed System-A trades in range. */}
        <StaggerItem>
          <PropFirmsAnalyticsSection data={propFirmAnalytics} />
        </StaggerItem>

        {d.totalTrades > 0 && <SectionNav />}

        {d.totalTrades === 0 ? (
          <StaggerItem>
            <EmptyState
              icon={CandlestickChart}
              title="No closed trades in this range"
              description="Log trades — or widen the date range — to see your performance analytics."
            />
          </StaggerItem>
        ) : (
          <>
            {/* Section A — Performance Overview (canonical, R-primary) */}
            <StaggerItem>
              <section id="section-overview" className="scroll-mt-24 space-y-3">
                <SectionHeading title="Performance Overview" hint="Realized R primary — PnL secondary" icon={Activity} />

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

                {/* The overview's figures as four ledgers — related numbers read
                    together instead of as a wall of identical tiles. Every metric
                    the tile grid showed is still here. */}
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                  <MetricLedger title="Result in R">
                    <LedgerRow label="Total realised R" sub={fmtUsd(c.overview.totalPnl)} value={fmtR(c.overview.totalRealizedR)} tone={rTone(c.overview.totalRealizedR)} lead />
                    <LedgerRow label="Expectancy" sub="per trade" value={fmtR(c.overview.expectancy)} tone={rTone(c.overview.expectancy)} />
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
                    <LedgerRow label="Longest win streak" value={String(c.overview.longestWinStreak)} tone="success" />
                    <LedgerRow label="Longest loss streak" value={String(c.overview.longestLossStreak)} tone="danger" />
                  </MetricLedger>
                  <MetricLedger title="Activity">
                    <LedgerRow
                      label="Executed trades"
                      sub={`${c.overview.cancelledCount} cancelled`}
                      value={String(c.overview.totalExecutedTrades)}
                      lead
                    />
                    <LedgerRow label="Trades per day" value={d.averageTradesPerDay.toFixed(2)} />
                    <LedgerRow
                      label="Override rate"
                      value={c.overview.overrideRate != null ? `${c.overview.overrideRate.toFixed(0)}%` : "—"}
                      tone={c.overview.overrideCount > 0 ? "danger" : "neutral"}
                    />
                  </MetricLedger>
                  {/* PnL — secondary, monetary, from the Performance Account ledger. */}
                  <MetricLedger title="Money" hint="Performance Account">
                    <LedgerRow label="Net P&L" value={moneySigned(d.netPnl)} tone={toneOf(d.netPnl)} lead />
                    <LedgerRow label="Gross profit" value={money(d.grossProfit)} tone="success" />
                    <LedgerRow label="Gross loss" value={money(d.grossLoss)} tone="danger" />
                    <LedgerRow label="Largest win" value={money(d.largestWin)} tone="success" />
                    <LedgerRow label="Largest loss" value={money(d.largestLoss)} tone="danger" />
                  </MetricLedger>
                </div>
              </section>
            </StaggerItem>

            {/* Equity Curve — ONE chart, R / $ / % switching (Analytics V2 §4).
                Full-width, the page's primary visualization alongside Discrepancy. */}
            <StaggerItem>
              <section id="section-equity-curve" className="scroll-mt-24 space-y-3">
                <SectionHeading
                  title="Equity Curve"
                  hint="canonical Performance Account performance — cancelled ideas excluded, pending never fabricated"
                  icon={TrendingUp}
                />
                <EquityCurveChart
                  data={d.equityCurve}
                  rCurve={c.cumulativeRCurve}
                  dollarCurve={d.drawdownCurve}
                  startingBalance={d.startingBalance}
                />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <MiniStat label="Starting balance" value={money(d.startingBalance)} />
                  <MiniStat label="Current balance" value={money(d.currentBalance)} />
                  <MiniStat
                    label="Total Realized R"
                    value={fmtR(c.overview.totalRealizedR)}
                    tone={c.overview.totalRealizedR > 0 ? "success" : c.overview.totalRealizedR < 0 ? "danger" : undefined}
                  />
                </div>
              </section>
            </StaggerItem>

            {/* Drawdown — through time, from the same canonical balance series (§5). */}
            <StaggerItem>
              <section id="section-drawdown" className="scroll-mt-24 space-y-3">
                <SectionHeading
                  title="Drawdown"
                  hint="decline from the running peak — Performance Account only, never Prop Firm cashflows"
                  icon={Wallet}
                />
                <ChartCard
                  title="Underwater"
                  icon={Wallet}
                  headline={{
                    value: formatPct(-d.currentDrawdownPercent, 1),
                    tone: d.currentDrawdownPercent > 0 ? "loss" : "profit",
                    caption: d.currentDrawdownPercent > 0 ? `below peak now · ${money(d.currentDrawdownAmount)}` : "at the running peak",
                  }}
                  plotHeight={200}
                  empty={
                    d.drawdownCurve.length < 2
                      ? { title: d.drawdownCurve.length === 0 ? "No settled trades in this range yet" : "One settled trade so far" }
                      : null
                  }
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
            </StaggerItem>

            {/* Discrepancy Gap (execution discrepancy) + Planned vs Actual (review aid — NOT a discrepancy) */}
            <StaggerItem>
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
                        <div className={cn("text-sm font-semibold tabular-nums", rTone(c.plannedVsActual.averageRealizedR) === "success" ? "text-success" : "text-danger")}>
                          {fmtR(c.plannedVsActual.averageRealizedR)}
                        </div>
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-[11px] text-muted-foreground">Gap (realized − planned)</div>
                        <div className={cn("text-sm font-semibold tabular-nums", rTone(c.plannedVsActual.averageGap) === "success" ? "text-success" : "text-danger")}>
                          {fmtR(c.plannedVsActual.averageGap)}
                        </div>
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-[11px] text-muted-foreground">Met/exceeded plan</div>
                        <div className="text-sm font-semibold tabular-nums">
                          {c.plannedVsActual.meetOrExceedRate != null ? `${c.plannedVsActual.meetOrExceedRate.toFixed(0)}%` : "—"}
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
                          No material entry/exit/risk deviations recorded — every planned trade played out as planned.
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
            </StaggerItem>

            {/* Strategy, Setup Type & Asset performance (frozen historical identity) */}
            <StaggerItem>
              <section id="section-strategy" className="scroll-mt-24 space-y-3">
                <SectionHeading
                  title="Strategy, Setup Type & Asset"
                  hint="frozen historical identity — never re-derived from live Strategy Lab config"
                  icon={Layers}
                />
                <div className="grid gap-4 lg:grid-cols-2">
                  <Card title="By strategy">
                    <GroupList stats={c.byStrategy} emptyLabel="No strategy-linked trades in this range." />
                  </Card>
                  <Card title="By Setup Type">
                    <GroupList stats={c.bySetupType} emptyLabel="No Setup Type used in this range." />
                  </Card>
                </div>
                <Card title="By asset">
                  <GroupList stats={c.byAsset} emptyLabel="No trades in this range yet." />
                </Card>
              </section>
            </StaggerItem>

            {/* Strategy Adherence + Confluences, plus Validated/Overridden and Daily Bias alignment */}
            <StaggerItem>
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
            </StaggerItem>

            {/* Weekday / month / direction / session / hour / risk breakdowns */}
            <StaggerItem>
              <div id="section-breakdowns" className="scroll-mt-24">
                <AnalyticsBreakdowns trading={d} canonical={c} />
              </div>
            </StaggerItem>

            {/* Behavioral analytics: psychology questionnaire + behaviour labels + mood */}
            <StaggerItem>
              <section id="section-behavioral" className="scroll-mt-24 space-y-4">
                <SectionHeading title="Behavioral Analytics" hint="historical patterns — not causation" icon={Brain} />
                <PsychologyAnalytics data={psychology} />
                <Card title="Behaviour Label Performance" hint="what behaviours co-occur with the biggest R gains/costs — correlation, not causation">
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
            </StaggerItem>

            {/* Daily account return heatmap */}
            <StaggerItem>
              <section id="section-daily" className="scroll-mt-24 space-y-3">
                <SectionHeading title="Daily Account Return" hint="% of balance per day — account accounting, not R" icon={CalendarDays} />
                <div className="glass rounded-2xl p-4">
                  <Heatmap
                    points={d.dailyPercents.map((p) => ({
                      dateKey: p.dateKey,
                      value: p.percent,
                      label: `${p.dateKey}: ${p.percent >= 0 ? "+" : ""}${p.percent.toFixed(2)}%`,
                    }))}
                    scale="pnl"
                  />
                </div>
              </section>
            </StaggerItem>

            {/* Opportunity Funnel — Edge Capture + Leakage vs Missed split */}
            <StaggerItem>
              <section id="section-opportunity" className="scroll-mt-24 space-y-3">
                <SectionHeading
                  title="Opportunity & Edge Capture"
                  hint="from tracked opportunities — separate from realized P&L"
                  icon={Target}
                />
                <OpportunityAnalytics data={d.opportunity} />
              </section>
            </StaggerItem>
          </>
        )}
        {/* Improvement (Stage 19.1) — last: commitment adherence over time, a
            separate question from realized performance, so it renders
            independent of the date-range/trade filters above. */}
        <StaggerItem>
          <section id="section-improvement" className="scroll-mt-24 space-y-3">
            <SectionHeading title="Improvement" hint="behavioral change — never profitability" icon={ClipboardList} />
            <AnalyticsImprovementSection weekly={improvement.weekly} monthly={improvement.monthly} />
          </section>
        </StaggerItem>

      </StaggerList>
    </div>
  );
}
