"use client";
import { PropFirmLogo } from "@/components/prop-firms/prop-firm-logo";

import { useState, useTransition } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import Decimal from "decimal.js";
import { saveParticipationAction } from "@/actions/trade-executions.actions";
import { toast } from "sonner";

import { PerformanceAccountRow } from "@/components/journal/workspace/performance-account-row";
import { useWorkspaceEditable } from "@/components/journal/workspace/editable-context";
import type {
  AccountAllocationSelectorDTO,
  ExecutionDTO,
} from "@/types/prop-firms";
import { useWorkspace } from "@/components/workspace/workspace-context";

export type AccountAllocationSectionProps = {
  dateKey: string;
  tradeId: string;
  propFirmAccounts: AccountAllocationSelectorDTO[];
  executions: ExecutionDTO[];
};

/** Performance Account + Prop Firm allocation are LIVE accounting — a
 *  simulated trade never has either (also refused server-side / by DB trigger). */
export function AccountAllocationSection(props: AccountAllocationSectionProps) {
  const { isBacktest } = useWorkspace();
  return isBacktest ? null : (
    <LiveAccountAllocationSection
      key={
        props.tradeId +
        JSON.stringify(props.executions.map((e) => [e.id, e.netPnl]))
      }
      {...props}
    />
  );
}

function LiveAccountAllocationSection({
  dateKey,
  tradeId,
  propFirmAccounts,
  executions,
}: AccountAllocationSectionProps) {
  const editable = useWorkspaceEditable();
  const [pending, start] = useTransition();
  const [draft, set] = useState<Record<string, string | null>>({});
  const saved = new Map(executions.map((e) => [e.propFirmAccountId, e]));
  const options = propFirmAccounts.filter(
    (a) =>
      a.currentStageId &&
      ["ACTIVE", "FUNDED"].includes(a.status) &&
      !saved.has(a.id) &&
      draft[a.id] == null,
  );
  const totals = new Map<string, Decimal>();

  const rows = propFirmAccounts.flatMap((a) => {
    const e = saved.get(a.id);
    if (!e && draft[a.id] == null) return [];
    const previous = e?.netPnl?.toFixed(2) ?? null;
    const raw = draft[a.id] === undefined ? (previous ?? "") : draft[a.id];
    const valid =
      raw !== null && /^[+-]?\d{1,12}(?:\.\d{1,2})?$/.test(raw.trim());
    const amount = valid ? new Decimal(raw.trim()).toFixed(2) : null;
    if (amount !== null)
      totals.set(
        a.accountCurrency,
        (totals.get(a.accountCurrency) ?? new Decimal(0)).plus(amount),
      );
    return [{ a, e, raw, amount }];
  });
  const invalid = rows.some(
    ({ a, raw, amount }) =>
      raw !== null && amount === null && draft[a.id] !== undefined,
  );
  const edits = rows
    .filter(
      ({ a, e, raw, amount }) =>
        draft[a.id] !== undefined &&
        (raw === null ||
          amount !== (e?.netPnl?.toFixed(2) ?? null) ||
          e?.isPnlEstimated),
    )
    .map(({ a, e, amount }) => ({
      account: a.id,
      id: e?.id ?? null,
      stage: a.currentStageId,
      previous: e?.netPnl?.toFixed(2) ?? null,
      amount,
    }));
  function save() {
    start(async () => {
      try {
        const result = await saveParticipationAction(tradeId, edits);
        if (!result.success) return void toast.error(result.error);
        set({});
        toast.success("Execution saved");
      } catch {
        toast.error("Unable to save. Check your connection and retry.");
      }
    });
  }
  return (
    <>
      <section className="space-y-3 rounded-xl border border-border bg-background/30 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Participating Accounts</h3>
          {editable && options.length > 0 && (
            <Select
              value={null}
              disabled={pending}
              onValueChange={(id) => {
                if (id) set({ ...draft, [id]: "" });
              }}
            >
              <SelectTrigger aria-label="Add Account" className="h-9 text-xs">
                <Plus className="size-4" />
                Add Account
              </SelectTrigger>
              <SelectContent>
                {options.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    <PropFirmLogo
                      name={a.companyName}
                      logoUrl={a.logoUrl}
                      className="size-6"
                    />
                    {a.companyName} · {a.displayName} · {a.currentStageName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        {!rows.length && (
          <p className="text-xs text-muted-foreground">
            {options.length
              ? "Optional · Enter each account’s realized net P&L separately."
              : "No participating accounts."}
          </p>
        )}
        {rows.map(({ a, e, raw, amount }) => {
          const locked =
            !editable ||
            pending ||
            !a.currentStageId ||
            !["ACTIVE", "FUNDED"].includes(a.status) ||
            (!!e && e.accountStageId !== a.currentStageId);
          return (
            <div
              key={a.id}
              className="flex flex-wrap items-center gap-2 border-t border-border pt-2"
            >
              <div className="flex min-w-0 flex-[1_1_12rem] items-center gap-2">
                <PropFirmLogo
                  name={a.companyName}
                  logoUrl={a.logoUrl}
                  className="size-8 shrink-0"
                />
                <div className="min-w-0 break-words text-xs">
                  <b>{a.displayName}</b>
                  <div className="text-muted-foreground">
                    {a.companyName} · {e?.stageName ?? a.currentStageName}
                    {e?.isPnlEstimated ? " · Estimated" : ""}
                  </div>
                </div>
              </div>
              {raw === null ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled={pending}
                  onClick={() => {
                    const next = { ...draft };
                    delete next[a.id];
                    set(next);
                  }}
                >
                  Undo removal
                </Button>
              ) : (
                <div className="flex max-w-full items-center gap-2">
                  <label className="text-xs text-muted-foreground">
                    P&amp;L · {a.accountCurrency}
                    <input
                      aria-label={
                        a.displayName + " trade P&L " + a.accountCurrency
                      }
                      disabled={locked}
                      placeholder="±0.00"
                      value={raw}
                      aria-invalid={!!raw && !amount}
                      onChange={(ev) =>
                        set({ ...draft, [a.id]: ev.target.value })
                      }
                      className={
                        "ml-2 h-10 w-28 rounded-lg border border-border bg-background/50 px-2 text-right text-base tabular-nums " +
                        (Number(amount) > 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : Number(amount) < 0
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-foreground")
                      }
                    />
                  </label>
                  {!locked && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={"Remove " + a.displayName}
                      onClick={() => set({ ...draft, [a.id]: null })}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {!!rows.length && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <strong aria-live="polite" className="tabular-nums">
              Total Account P&amp;L:{" "}
              {invalid || !totals.size
                ? "—"
                : Array.from(totals, ([currency, total]) =>
                    total.toNumber().toLocaleString("en-US", {
                      style: "currency",
                      currency,
                      signDisplay: "exceptZero",
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }),
                  ).join(" · ")}
            </strong>
            {editable && (
              <Button
                type="button"
                disabled={!edits.length || invalid || pending}
                onClick={save}
              >
                {pending ? "Saving…" : "Save execution"}
              </Button>
            )}
          </div>
        )}
        {invalid && (
          <p className="text-xs text-muted-foreground">
            Enter a signed amount with up to two decimal places for each added
            account.
          </p>
        )}
      </section>
      <details>
        <summary className="cursor-pointer text-xs text-muted-foreground">
          Performance account risk
        </summary>
        <PerformanceAccountRow dateKey={dateKey} tradeId={tradeId} />
      </details>
    </>
  );
}
