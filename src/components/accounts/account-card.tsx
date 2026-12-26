"use client";

import { ArrowUpRight } from "lucide-react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { PropFirmAccountDialog } from "@/components/accounts/prop-firm-account-dialog";
import { BrokerageAccountDialog } from "@/components/accounts/brokerage-account-dialog";
import { archiveTradingAccount } from "@/actions/accounts.actions";
import {
  computeBrokerageMetrics,
  computePropFirmRoi,
} from "@/domain/accounts/derived";
import { MiniEquityCurve } from "@/components/analytics/mini-equity-curve";
import { TrackRecordTable } from "@/components/accounts/track-record-table";
import type { TradingAccountDTO } from "@/types/accounts";

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: "Active",
  PASSED: "Passed",
  FAILED: "Failed",
  SUSPENDED: "Suspended",
  CLOSED: "Closed",
};

const PHASE_LABELS: Record<string, string> = {
  PHASE_1: "Phase 1",
  PHASE_2: "Phase 2",
  MASTER: "Master",
};

import { money } from "./money";
import Link from "next/link";
import type { Linked } from "./funding";
function percent(n: number) {
  return `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`;
}

export function AccountCard({
  account,
  link,
  detailed,
  onOpen,
  fundingUnavailable,
}: {
  account: TradingAccountDTO;
  link?: Linked;
  detailed?: boolean;
  onOpen?: () => void;
  fundingUnavailable?: boolean;
}) {
  const code =
    fundingUnavailable && account.kind === "PROP_FIRM"
      ? ""
      : (link?.currency ?? "USD");
  const currency = (n: number | null) => money(n, code);
  const stage = link?.stages.find((s) => s.status === "ACTIVE");

  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      const result = await archiveTradingAccount(account.id);
      if (!result.success) {
        toast.error(result.error ?? "Failed to remove account.");
        return;
      }
      setConfirmOpen(false);
      router.refresh();
    });
  }

  const isPropFirm = account.kind === "PROP_FIRM";
  const roi = isPropFirm
    ? computePropFirmRoi(account.purchaseCost, account.totalPayouts)
    : null;
  const brokerage = !isPropFirm
    ? computeBrokerageMetrics({
        startingBalance: account.startingBalance,
        currentBalance: account.currentBalance,
        totalWithdrawals: account.totalWithdrawals,
        totalDeposits: account.totalDeposits,
      })
    : null;

  return (
    <div
      className="glass panel portfolio-card space-y-4"
      data-kind={account.kind}
    >
      <small>
        {isPropFirm ? "Prop firm" : "Brokerage"} ·{" "}
        {code || "Currency unavailable"}
      </small>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-semibold text-lg">
            {onOpen ? (
              <button onClick={onOpen} className="text-left">
                {account.name}
              </button>
            ) : (
              account.name
            )}
          </div>
          <div className="text-xs text-muted-foreground">
            {isPropFirm
              ? link?.firm || account.propFirmName
              : account.brokerName}
            {!link &&
              isPropFirm &&
              account.phase &&
              ` · ${PHASE_LABELS[account.phase]}`}
          </div>
        </div>
        <Badge
          data-status={account.status}
          variant="outline"
          className="shrink-0"
        >
          {STATUS_LABELS[account.status]}
        </Badge>
      </div>

      {link && (
        <Link href={link.href} className="funding-link">
          {link.status.replaceAll("_", " ")}{" "}
          {stage &&
            stage.name.toUpperCase() !== link.status &&
            " · " + stage.name}{" "}
          <ArrowUpRight aria-hidden size={15} className="inline-block" />
        </Link>
      )}
      <div className="account-metrics grid grid-cols-2 gap-3 text-sm">
        <Metric
          label={link ? "Trade balance" : "Current balance"}
          value={currency(account.currentBalance)}
        />
        {isPropFirm ? (
          <>
            <Metric
              label="Account size"
              value={currency(account.accountSize)}
            />
            <Metric
              label="Purchase cost"
              value={currency(account.purchaseCost)}
            />
            <Metric
              label={link ? "Manual payouts" : "Total payouts"}
              value={currency(account.totalPayouts)}
            />
            <Metric
              label={link ? "Manual ROI" : "ROI"}
              value={roi == null ? "—" : percent(roi)}
              tone={roi == null ? "neutral" : roi >= 0 ? "success" : "danger"}
            />
          </>
        ) : (
          <>
            <Metric
              label="Starting balance"
              value={currency(account.startingBalance)}
            />
            <Metric
              label="Net profit"
              value={
                brokerage?.netProfit == null
                  ? "—"
                  : currency(brokerage.netProfit)
              }
              tone={
                brokerage?.netProfit == null
                  ? "neutral"
                  : brokerage.netProfit >= 0
                    ? "success"
                    : "danger"
              }
            />
            <Metric
              label="Total return"
              value={
                brokerage?.totalReturnPercent == null
                  ? "—"
                  : percent(brokerage.totalReturnPercent)
              }
              tone={
                brokerage?.totalReturnPercent == null
                  ? "neutral"
                  : brokerage.totalReturnPercent >= 0
                    ? "success"
                    : "danger"
              }
            />
            <Metric
              label="Equity growth"
              value={
                brokerage?.currentEquityGrowthPercent == null
                  ? "—"
                  : percent(brokerage.currentEquityGrowthPercent)
              }
              tone={
                brokerage?.currentEquityGrowthPercent == null
                  ? "neutral"
                  : brokerage.currentEquityGrowthPercent >= 0
                    ? "success"
                    : "danger"
              }
            />
          </>
        )}
      </div>

      {detailed && !isPropFirm && (
        <div className="grid grid-cols-2 gap-3">
          <Metric label="Deposits" value={currency(account.totalDeposits)} />
          <Metric
            label="Withdrawals"
            value={currency(account.totalWithdrawals)}
          />
        </div>
      )}
      {detailed && link && (
        <div className="funding-record space-y-3">
          <h3>Prop Firms ledger</h3>
          <p>
            Trade balance tracks allocations. The firm ledger also reflects its
            own account events. Manual payout totals are tracked separately.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Metric label="Firm balance" value={currency(link.balance)} />
            <Metric label="Recorded equity" value={currency(link.equity)} />
          </div>
          <h3>Funding stages and limits</h3>
          {link.stages.length === 0 && <p>No stages recorded.</p>}
          {link.stages.map((s, i) => (
            <details key={i} open={s.status === "ACTIVE"}>
              <summary>
                {s.name} · {s.status.replaceAll("_", " ")}
              </summary>
              {s.rules.length ? (
                s.rules.map((r) => (
                  <p key={r.id}>
                    {r.name} · {r.value}{" "}
                    {[r.basis, r.period]
                      .filter(Boolean)
                      .join(" · ")
                      .replaceAll("_", " ")}
                  </p>
                ))
              ) : (
                <p>No enabled rules recorded.</p>
              )}
            </details>
          ))}
          <Link href={link.href}>
            Check rule compliance in Prop Firms{" "}
            <ArrowUpRight aria-hidden size={15} className="inline-block" />
          </Link>
          <h3>Payout history</h3>
          {link.payouts.length ? (
            link.payouts.map((p) => (
              <p key={p.id}>
                {p.date?.slice(0, 10) ?? "Undated"} · {p.status} ·{" "}
                {p.status === "PAID" ? "Received" : "Gross"}{" "}
                {currency(p.amount)}
              </p>
            ))
          ) : (
            <p>No itemised payouts recorded.</p>
          )}
        </div>
      )}
      {detailed && account.notes && (
        <p className="text-xs text-muted-foreground">{account.notes}</p>
      )}

      {detailed && <h3>Balance after each trade</h3>}
      <MiniEquityCurve
        points={account.trackRecord.map((e) => ({ balance: e.runningBalance }))}
      />

      {detailed ? (
        <div className="space-y-3">
          <h3>Trade history · {account.trackRecord.length}</h3>
          <TrackRecordTable entries={account.trackRecord} code={code} />
        </div>
      ) : (
        account.trackRecord.length > 0 && (
          <details className="text-xs">
            <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
              Recent trade track record
            </summary>
            <div className="mt-2">
              <TrackRecordTable
                entries={account.trackRecord}
                limit={5}
                code={code}
              />
            </div>
          </details>
        )
      )}

      <div className="flex items-center justify-end gap-1 border-t border-border pt-2">
        {onOpen && (
          <button className="mr-auto text-sm" onClick={onOpen}>
            View account →
          </button>
        )}
        {isPropFirm ? (
          <PropFirmAccountDialog
            mode="edit"
            accountId={account.id}
            defaultValues={{
              name: account.name,
              propFirmName: account.propFirmName ?? "",
              accountSize: account.accountSize ?? 0,
              phase: account.phase ?? "PHASE_1",
              purchaseCost: account.purchaseCost ?? 0,
              totalPayouts: account.totalPayouts ?? 0,
              status: account.status,
              notes: account.notes ?? undefined,
            }}
          />
        ) : (
          <BrokerageAccountDialog
            mode="edit"
            accountId={account.id}
            defaultValues={{
              name: account.name,
              brokerName: account.brokerName ?? "",
              startingBalance: account.startingBalance ?? 0,
              totalWithdrawals: account.totalWithdrawals ?? 0,
              totalDeposits: account.totalDeposits ?? 0,
              status: account.status,
              notes: account.notes ?? undefined,
            }}
          />
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Archive account"
          onClick={() => setConfirmOpen(true)}
        >
          <Trash2 />
        </Button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Remove this account?"
        description={`"${account.name}" will be archived and removed from My Accounts. This can't be undone from here.`}
        confirmLabel="Remove"
        variant="destructive"
        isPending={isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function Metric({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "neutral" | "success" | "danger";
}) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div
        className={cn(
          "font-medium tabular-nums",
          tone === "success" && "text-success",
          tone === "danger" && "text-danger",
        )}
      >
        {value}
      </div>
    </div>
  );
}
