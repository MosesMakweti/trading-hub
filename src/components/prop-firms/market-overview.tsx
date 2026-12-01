import { LedgerRow, MetricLedger } from "@/components/viz/metric-ledger";
import { ProgressRing } from "@/components/analytics/progress-ring";
import { formatCurrency, formatSignedCurrency } from "@/components/journal/workspace/workspace-ui";
import type { AggregateMetrics } from "@/domain/prop-firms/metrics";

function formatPercent(n: number | null): string {
  return n == null ? "—" : `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`;
}

function toneFor(n: number | null): "neutral" | "success" | "danger" {
  if (n == null || n === 0) return "neutral";
  return n > 0 ? "success" : "danger";
}

/**
 * The Market Overview — every metric from spec section 2, computed entirely
 * from `aggregateAccounts` (domain/prop-firms/metrics.ts). One prominent
 * ring for the pass rate (the one metric that's naturally 0-100%); the rest
 * are three ledgers (pipeline, capital, economics) instead of 13 equal tiles.
 */
export function MarketOverview({
  metrics,
  firmCount,
  passRatePercent,
}: {
  metrics: AggregateMetrics;
  firmCount: number;
  passRatePercent: number | null;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[auto_1fr]">
      <div className="glass flex flex-col items-center justify-center gap-2 rounded-2xl p-5">
        <ProgressRing
          value={passRatePercent}
          size={92}
          stroke={7}
          tone={passRatePercent == null ? "muted" : passRatePercent >= 50 ? "success" : "warning"}
          label="Challenge pass rate"
        />
        {passRatePercent == null && (
          <span className="text-center text-[11px] text-muted-foreground">No resolved stages yet</span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <MetricLedger title="Pipeline" hint={`${firmCount} firm${firmCount === 1 ? "" : "s"}`}>
          <LedgerRow label="Active challenges" sub={`of ${metrics.activeAccountCount} active accounts`} value={String(metrics.activeChallengeCount)} count={{ value: metrics.activeChallengeCount }} lead />
          <LedgerRow label="Funded accounts" value={String(metrics.fundedCount)} tone={metrics.fundedCount > 0 ? "success" : "neutral"} />
          <LedgerRow label="At risk" value={String(metrics.atRiskCount)} tone={metrics.atRiskCount > 0 ? "danger" : "neutral"} />
          <LedgerRow label="Breached" value={String(metrics.breachedCount)} tone={metrics.breachedCount > 0 ? "danger" : "neutral"} />
        </MetricLedger>
        <MetricLedger title="Capital" hint="Real broker data">
          <LedgerRow
            label="Combined balance"
            value={formatCurrency(metrics.combinedCurrentBalance)}
            count={{ value: metrics.combinedCurrentBalance, decimals: 2, prefix: "$", grouping: true }}
            lead
          />
          <LedgerRow label="Net trading P&L" value={formatSignedCurrency(metrics.netTradingPnl)} tone={toneFor(metrics.netTradingPnl)} />
        </MetricLedger>
        <MetricLedger title="Economics" hint="What the accounts cost and paid">
          <LedgerRow label="Net prop-firm profit" sub="payouts minus costs" value={formatSignedCurrency(metrics.netPropFirmProfit)} tone={toneFor(metrics.netPropFirmProfit)} count={{ value: metrics.netPropFirmProfit, decimals: 2, prefix: "$", grouping: true, signed: true }} lead />
          <LedgerRow label="Payouts received" value={formatCurrency(metrics.totalPayoutsReceived)} />
          <LedgerRow label="Total costs" value={formatCurrency(metrics.totalCosts)} />
          <LedgerRow label="Account ROI" value={formatPercent(metrics.accountRoiPercent)} tone={toneFor(metrics.accountRoiPercent)} />
          <LedgerRow label="Trader investment ROI" value={formatPercent(metrics.traderInvestmentRoiPercent)} tone={toneFor(metrics.traderInvestmentRoiPercent)} />
        </MetricLedger>
      </div>
    </div>
  );
}
