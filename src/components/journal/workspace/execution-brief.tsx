import type { TradeWorkspaceDTO } from "@/types/trades";
import type { ExecutionDTO } from "@/types/prop-firms";
import { formatPerformancePnl, formatRR, formatCurrency } from "./workspace-ui";
import { parseSymbol, formatTargetPrice } from "@/domain/trade-plan/instrument-catalog";
export function ExecutionBrief({
  trade: t,
  executions,
  names,
}: {
  trade: TradeWorkspaceDTO;
  executions: ExecutionDTO[];
  names: Record<string, string>;
}) {
  const precision = parseSymbol(t.assetSymbol).spec?.decimalPrecision ?? null;
  const price = (value: number | null) => (value == null ? "—" : formatTargetPrice(value, precision));
  const cash = (value: number | null) => (value == null ? "—" : formatCurrency(value));
  const cancelled = t.reviewLifecycleStatus === "CANCELLED_NEVER_TRIGGERED";
  return (
    <section className="j-brief" aria-label="Execution overview">
      <dl>
        {[
          ["Actual entry", price(t.actualEntry)],
          ["Current stop", price(t.actualStopLoss)],
          ["First target", price(t.targets[0]?.targetPrice ?? null)],
          ["Actual exit", price(t.actualExit)],
          ["Planned R", t.expectedRR == null ? "—" : formatRR(t.expectedRR)],
          ["Risk", t.performanceRisk ? t.performanceRisk.riskPercent + "%" : "—"],
          ["Performance gross", cash(t.performancePnlGross)],
          [
            "Performance net",
            cancelled && t.performancePnlNet == null ? "—" : formatPerformancePnl(t.performancePnlNet),
          ],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <details>
        <summary>
          Accounts &amp; costs · {t.accounts.length} allocations · {executions.length} firm executions
        </summary>
        {t.accounts.map((a, i) => (
          <p key={i}>
            <b>{a.name}</b> · Risk {a.riskInputType === "PERCENT" ? a.riskValue + "%" : cash(a.riskValue)} · Gross{" "}
            {cash(a.closingPnlGross)} · Net {cash(a.closingPnlNet)}
          </p>
        ))}
        {executions.map((e) => (
          <div key={e.id}>
            <h3>
              {names[e.propFirmAccountId] ?? e.stageName} · {e.status.replaceAll("_", " ")}{" "}
              {e.isPnlEstimated ? "· Estimated P&L" : ""}
            </h3>
            <dl>
              {[
                ["Entry", price(e.actualEntry)],
                ["Exit", price(e.actualExit)],
                ["Lots", e.actualLotSize ?? "—"],
                ["Contracts", e.actualContractQty ?? "—"],
                ["Gross", cash(e.grossPnl)],
                ["Commission", cash(e.commission)],
                ["Swap", cash(e.swapFinancing)],
                ["Other fees", cash(e.otherFees)],
                ["Net", cash(e.netPnl)],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </details>
    </section>
  );
}
