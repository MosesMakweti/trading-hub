import { cn } from "@/lib/utils";
import { TAG_STYLES } from "@/components/ui/tag";
import { formatRR, formatSignedCurrency } from "@/components/journal/workspace/workspace-ui";
import type { DayCloseSummaryDTO } from "@/server/services/close-day.service";
import { CompositionBar } from "@/components/viz/composition-bar";
import { VIZ, tint } from "@/components/viz/tokens";

/**
 * Shared presentational widgets for a day's compact performance summary —
 * used by both the Close Trading Day dialog (Today, live) and the Journal
 * day view (Stage 9, historical). One implementation, reused, per the "don't
 * rebuild the same calculations/UI independently" rule — both read the exact
 * same Stage 8 DayCloseSummaryDTO.
 */

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "success" | "danger" | "muted";
}) {
  return (
    <div className="space-y-0.5">
      <div className="label">{label}</div>
      <div
        className={cn(
          "figure text-base",
          tone === "success" && "text-success",
          tone === "danger" && "text-danger",
          tone === "muted" && "text-muted-foreground",
        )}
      >
        {value}
      </div>
    </div>
  );
}

/** `showPnl=false` in a backtest — simulated days are R-only (no Performance Account money). */
export function DaySummaryGrid({ summary, showPnl = true }: { summary: DayCloseSummaryDTO; showPnl?: boolean }) {
  const r = summary.totalRealizedRSoFar;
  const rTone = r > 0 ? "text-success" : r < 0 ? "text-danger" : "text-foreground";
  // Process facts: only the ones that need attention stand out; a clean day
  // says so once instead of showing a row of zeros.
  const attention = [
    { label: "Overrides", value: summary.overrideCount },
    { label: "Missed valid setups", value: summary.missedValidOpportunityCount },
    { label: "Process breaches", value: summary.processBreachCount },
  ];
  const flagged = attention.filter((a) => a.value > 0);
  return (
    <div className="space-y-4 rounded-xl border border-border bg-background/40 p-4">
      {/* The day's result leads — realised R, then money, then the W/L/BE split. */}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
          <div>
            <div className="label">{summary.pendingCount > 0 ? "Realised R so far" : "Realised R"}</div>
            <div className={cn("figure mt-1 text-[2rem]", summary.tradeCount === 0 ? "text-muted-foreground" : rTone)}>
              {summary.tradeCount === 0 ? "—" : formatRR(r)}
            </div>
          </div>
          {showPnl && summary.tradeCount > 0 && (
            <div>
              <div className="label">Performance P&amp;L</div>
              <div className={cn("figure mt-1 text-xl", summary.totalPnl > 0 ? "text-success" : summary.totalPnl < 0 ? "text-danger" : "text-foreground")}>
                {formatSignedCurrency(summary.totalPnl)}
              </div>
            </div>
          )}
          <div>
            <div className="label">Wins · losses · breakeven</div>
            <div className="figure mt-1 text-xl">
              <span className="text-success">{summary.wins}</span>
              <span className="mx-1.5 text-muted-foreground/50">/</span>
              <span className="text-danger">{summary.losses}</span>
              <span className="mx-1.5 text-muted-foreground/50">/</span>
              <span className="text-muted-foreground">{summary.breakevens}</span>
            </div>
          </div>
        </div>
        <div className="min-w-[14rem] flex-1 space-y-1.5 sm:max-w-sm">
          <div className="label">
            {summary.tradeCount} trade{summary.tradeCount === 1 ? "" : "s"} recorded
          </div>
          {summary.tradeCount > 0 ? (
            <CompositionBar
              height={8}
              parts={[
                { key: "s", label: "Settled", value: summary.settledCount, color: "var(--viz-1)" },
                // "Pending" always means outcome-not-yet-calculable, never a fake $0.
                { key: "p", label: "Pending", value: summary.pendingCount, color: tint("var(--viz-1)", 40), detail: "outcome not yet calculable" },
                { key: "c", label: "Cancelled", value: summary.cancelledCount, color: VIZ.neutral },
              ]}
            />
          ) : (
            <p className="text-sm text-muted-foreground">No trades on this day.</p>
          )}
        </div>
      </div>

      {/* Process — quieter, below the result. */}
      <div className="grid grid-cols-2 gap-3 border-t border-border/60 pt-3 sm:grid-cols-4">
        {flagged.length === 0 ? (
          <div className="col-span-2 flex items-center gap-2 text-sm">
            <span className="size-1.5 rounded-full bg-success" aria-hidden />
            <span>Clean process</span>
            <span className="text-muted-foreground">no overrides, missed valid setups or breaches</span>
          </div>
        ) : (
          flagged.map((a) => <Stat key={a.label} label={a.label} value={String(a.value)} tone="danger" />)
        )}
        <Stat
          label="Avg. strategy adherence"
          value={summary.averageTradeQualityPercent == null ? "—" : `${summary.averageTradeQualityPercent.toFixed(0)}%`}
          tone={summary.averageTradeQualityPercent == null ? "muted" : undefined}
        />
        <Stat
          label="Avg. psychology"
          value={summary.averagePsychologyPercent == null ? "—" : `${summary.averagePsychologyPercent.toFixed(0)}%`}
          tone={summary.averagePsychologyPercent == null ? "muted" : undefined}
        />
      </div>
    </div>
  );
}

export function DayBehaviourRecap({ summary }: { summary: DayCloseSummaryDTO }) {
  const positive = summary.behaviourLabels.filter((l) => l.polarity === "POSITIVE");
  const negative = summary.behaviourLabels.filter((l) => l.polarity === "NEGATIVE");
  if (positive.length === 0 && negative.length === 0) return null;

  return (
    <div className="space-y-2 rounded-xl border border-border bg-background/40 p-3">
      <span className="text-xs font-semibold text-muted-foreground">Behaviour recap</span>
      {positive.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {positive.map((l) => (
            <span key={l.id} className={cn("rounded-full border px-2.5 py-0.5 text-xs font-medium", TAG_STYLES[l.color].chip)}>
              {l.name} × {l.count}
            </span>
          ))}
        </div>
      )}
      {negative.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {negative.map((l) => (
            <span key={l.id} className={cn("rounded-full border px-2.5 py-0.5 text-xs font-medium", TAG_STYLES[l.color].chip)}>
              {l.name} × {l.count}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
