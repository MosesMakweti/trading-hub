"use client";

import { useDashboardPrivacy } from "./privacy-mode";
import { useMemo, useState } from "react";
import { TrendingUp } from "lucide-react";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChartCard, ChartStat, ChartStatRow } from "@/components/viz/chart-card";
import { ChartLegend } from "@/components/viz/chart-legend";
import { EquityInstrument, type EquityPoint } from "@/components/viz/equity-instrument";
import { formatDateRange, formatValue, type ValueUnit } from "@/components/viz/format";
import { annotateSeries } from "@/components/viz/series";
import { polarityOf, VIZ } from "@/components/viz/tokens";
import type { EquityCurvePoint } from "@/domain/performance/rr";

import type { dashboardR } from "@/domain/performance/dashboard-r";

type Mode = "percent" | "r" | "dollar" | "comparison";

const MODE_LABEL: Record<Mode, string> = {
  percent: "%",
  r: "R",
  dollar: "$",
  comparison: "Expected vs Actual",
};

export function CommandEquityCurve({
  data,
  startingBalance,
  series,
}: {
  data: EquityCurvePoint[];
  startingBalance: number;
  series: ReturnType<typeof dashboardR>;
}) {
  const { comparison: expectedVsActual, actualCurve, matched, recorded, settled } = series;
  const [choice, setMode] = useState<Mode>("percent");
  const hidden = useDashboardPrivacy();
  const mode = hidden && choice === "dollar" ? "percent" : choice;
  const isComparison = mode === "comparison";

  const unit: ValueUnit = mode === "dollar" ? "money" : mode === "percent" ? "percent" : "r";
  const baseline = mode === "dollar" ? startingBalance : 0;

  const points: EquityPoint[] = useMemo(() => {
    if (isComparison) return expectedVsActual.map((p) => ({ x: p.dateKey, value: p.cumulativeActualR }));
    if (mode === "r") return actualCurve;
    return data.map((d) => ({
      x: d.dateKey,
      value: mode === "dollar" ? startingBalance * (1 + d.cumulativeCompounding / 100) : d.cumulativeCompounding,
    }));
  }, [actualCurve, data, mode, startingBalance, expectedVsActual, isComparison]);

  const reference = useMemo(
    () =>
      isComparison ? { label: "Expected R", values: expectedVsActual.map((p) => p.cumulativeExpectedR) } : undefined,
    [isComparison, expectedVsActual],
  );

  const summary = useMemo(() => annotateSeries(points, baseline).summary, [points, baseline]);
  const isEmpty = points.length < 2;
  const lastExpected = isComparison ? expectedVsActual[expectedVsActual.length - 1]?.cumulativeExpectedR : undefined;

  return (
    <ChartCard
      className={mode === "dollar" ? "dash-dollar" : undefined}
      title={
        isComparison
          ? `Paired R · ${matched} of ${settled} settled trades`
          : mode === "r"
            ? `Actual R · ${recorded} of ${settled} settled trades`
            : "Equity curve"
      }
      hint={
        isComparison && !matched && recorded
          ? "All recorded actuals: " +
            formatValue(actualCurve.at(-1)!.value, "r", { signed: true }) +
            " · " +
            recorded +
            " trades"
          : undefined
      }
      icon={TrendingUp}
      plotHeight={points.length ? 260 : 148}
      actions={
        <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
          <TabsList aria-label="Equity mode">
            {(["percent", "r", "dollar", "comparison"] as const).map((m) => (
              <TabsTrigger disabled={hidden && m === "dollar"} key={m} value={m}>
                {MODE_LABEL[m]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      }
      headline={
        summary && !isEmpty
          ? {
              value: formatValue(summary.change, unit, { signed: true }),
              tone: polarityOf(summary.change),
              caption: formatDateRange(points[0].x, points[points.length - 1].x),
            }
          : undefined
      }
      legend={
        isComparison && matched > 0 ? (
          <ChartLegend
            items={[
              {
                key: "actual",
                label: "Actual R",
                color: summary && summary.end < 0 ? VIZ.loss : VIZ.profit,
                mark: "line",
              },
              { key: "expected", label: "Expected R", color: VIZ.reference, mark: "dash" },
            ]}
          />
        ) : undefined
      }
      empty={
        isEmpty
          ? {
              hint:
                isComparison && !points.length
                  ? "Record planned and actual R on the same trade to compare execution."
                  : isComparison && points.length === 1
                    ? `Expected ${formatValue(lastExpected!, "r")} · Actual ${formatValue(points[0].value, "r")}`
                    : !points.length
                      ? "Choose another period or return after a trade settles."
                      : undefined,
              title:
                points.length === 1
                  ? `${points[0].x} · ${formatValue(points[0].value, unit)} · One observation. A trend needs at least two.`
                  : isComparison
                    ? "No settled trades with both planned and actual R"
                    : mode === "r"
                      ? "No settled trades with recorded R"
                      : "No closed trades in this range yet",
            }
          : null
      }
      footer={
        summary &&
        !isEmpty && (
          <ChartStatRow cols={3}>
            {isComparison && lastExpected != null ? (
              <>
                <ChartStat
                  label="Actual"
                  value={formatValue(summary.end, "r", { signed: true })}
                  tone={polarityOf(summary.end)}
                />
                <ChartStat label="Expected" value={formatValue(lastExpected, "r", { signed: true })} />
                <ChartStat
                  label="Gap"
                  value={formatValue(summary.end - lastExpected, "r", { signed: true })}
                  tone={polarityOf(summary.end - lastExpected)}
                  hint="actual − expected"
                />
              </>
            ) : (
              <>
                <ChartStat
                  label="Period high"
                  value={formatValue(summary.high.value, unit, { signed: unit !== "money" })}
                />
                <ChartStat
                  label="Max drawdown"
                  value={
                    summary.maxDrawdown ? formatValue(-summary.maxDrawdown.amount, unit, { signed: true }) : "None"
                  }
                  tone={summary.maxDrawdown ? "loss" : undefined}
                />
                <ChartStat
                  label="Up / down"
                  value={`${summary.ups} / ${summary.downs}`}
                  hint={mode === "percent" || mode === "r" || mode === "dollar" ? "days" : undefined}
                />
              </>
            )}
          </ChartStatRow>
        )
      }
    >
      <EquityInstrument
        balanceLine={mode === "dollar"}
        animate={false}
        points={points}
        unit={unit}
        baseline={baseline}
        baselineLabel={mode === "dollar" ? "Start balance" : "Start"}
        valueLabel={
          isComparison ? "Actual R" : mode === "dollar" ? "Balance" : mode === "r" ? "Cumulative R" : "Return"
        }
        reference={reference}
        height={260}
      />
    </ChartCard>
  );
}
