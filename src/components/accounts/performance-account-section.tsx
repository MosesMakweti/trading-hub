"use client";

import { ResultFocus, OutcomeBar } from "@/components/analytics/performance-band";
import { CountUp } from "@/components/analytics/count-up";
import { useState } from "react";
import { RotateCcw } from "lucide-react";

import { KpiCard } from "@/components/analytics/kpi-card";
import { EquityCurveChart } from "@/components/analytics/equity-curve-chart";
import { TrackRecordTable } from "@/components/accounts/track-record-table";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { resetPerformanceAccountAction } from "@/actions/accounts.actions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import type { EquityCurvePoint } from "@/domain/performance/rr";
import type { PerformanceAccountDTO } from "@/types/accounts";
import { DataSourceChip } from "@/components/accounts/data-source-chip";

function currency(n: number) {
  return n.toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

function percent(n: number) {
  return `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;
}

export function PerformanceAccountSection({
  account,
  equityCurve,
  winRate,
  profitFactor,
}: {
  account: PerformanceAccountDTO;
  equityCurve: EquityCurvePoint[];
  winRate: number | null;
  profitFactor: number | null;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  async function handleReset() {
    setIsPending(true);
    const result = await resetPerformanceAccountAction();
    setIsPending(false);
    if (!result.success) {
      toast.error(result.error ?? "Failed to reset.");
      return;
    }
    setConfirmOpen(false);
    toast.success("Performance Account reset. All trading history has been cleared.");
    router.refresh();
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex flex-wrap items-center gap-2 text-lg font-semibold">
            {account.name}
            <DataSourceChip kind="virtual" />
          </h2>
          <p className="text-sm text-muted-foreground">
            The application&apos;s master ledger — every dashboard number is derived from this
            account.
          </p>
        </div>
        <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setConfirmOpen(true)}>
          <RotateCcw className="size-3.5" />
          Reset Performance Account
        </Button>
      </div>

      <ResultFocus label="Net profit · Performance account" sign={account.netProfit} value={<CountUp value={account.netProfit} prefix="$" decimals={2} grouping />}>
        <OutcomeBar wins={account.trackRecord.filter(t=>t.pnl!=null&&t.pnl>0).length} losses={account.trackRecord.filter(t=>t.pnl!=null&&t.pnl<0).length} flat={account.trackRecord.filter(t=>t.pnl===0).length}/>
      </ResultFocus>
      <div className="panel-grid grid-cols-2 xl:grid-cols-4">
        <KpiCard
          className="col-span-1"
          label="Current Balance"
          value={currency(account.currentBalance)}
          count={{ value: account.currentBalance, prefix: "$", decimals: 2, grouping: true }}
        />
        <KpiCard
          label="Total Return"
          value={percent(account.totalReturnPercent)}
          count={{ value: account.totalReturnPercent, decimals: 2, suffix: "%", signed: true }}
          tone={account.totalReturnPercent >= 0 ? "success" : "danger"}
          spark={equityCurve.map((p) => p.cumulativeCompounding)}
          sparkTone="auto"
        />
        <KpiCard
          label="Win Rate"
          value={winRate == null ? "—" : `${winRate.toFixed(1)}%`}
          count={winRate == null ? undefined : { value: winRate, decimals: 1, suffix: "%" }}
        />
        <KpiCard
          label="Profit Factor"
          value={profitFactor == null ? "—" : profitFactor.toFixed(2)}
          count={profitFactor == null ? undefined : { value: profitFactor, decimals: 2 }}
        />
      </div>

      <EquityCurveChart data={equityCurve} />

      <div className="glass panel space-y-3">
        <h3 className="text-[15px] font-semibold text-foreground">Recent Trade History</h3>
        <TrackRecordTable entries={account.trackRecord} limit={10} />
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Reset the Performance Account?"
        description="This permanently deletes every trade, daily note, and psychology record, and resets the Performance Account balance back to $100,000. Other accounts keep their own details but their trade history is cleared too. This can't be undone."
        confirmLabel="Reset everything"
        variant="destructive"
        isPending={isPending}
        onConfirm={handleReset}
      />
    </section>
  );
}
