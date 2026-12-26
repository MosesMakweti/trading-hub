"use client";
import { useState } from "react";
import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  Bar,
  BarChart,
  ReferenceLine,
} from "recharts";
import { fmtMoney, fmtWallClock, fmtR } from "./format";
import type { BacktestResultsDTO } from "@/server/services/simulation/sim-study.service";

export function EquityCurve({
  points,
  currency,
  trades,
}: {
  points: BacktestResultsDTO["equityCurve"];
  currency: string;
  trades: BacktestResultsDTO["trades"];
}) {
  const [mode, setMode] = useState("Balance");
  const money = mode === "Balance",
    bars = mode === "Distribution";
  const format = (n: number) => (money ? fmtMoney(n, currency) : fmtR(n));
  let total = 0,
    peak = 0;
  const declines = trades.flatMap((t, i) => {
    if (t.r == null) return [];
    total += t.r;
    peak = Math.max(peak, total);
    return [{ index: i + 1, value: total - peak, time: t.closed }];
  });
  const buckets = ["< −1", "−1 to <0", "0", "0+ to 1", "> 1"].map((label) => ({
    label,
    count: 0,
  }));
  for (const { r } of trades)
    if (r != null)
      buckets[r < -1 ? 0 : r < 0 ? 1 : r === 0 ? 2 : r <= 1 ? 3 : 4].count++;
  const data = money
    ? points.map((p, index) => ({ index, time: p.time, value: p.balance }))
    : [{ index: 0, time: points[0].time, value: 0 }, ...declines];
  const style = {
    background: "var(--card)",
    borderColor: "var(--border)",
    borderRadius: 10,
    fontSize: 12,
  };
  return (
    <figure className="min-w-0">
      <div className="flex flex-wrap gap-1 mb-3">
        {["Balance", "Drawdown", "Distribution"].map((m) => (
          <button
            key={m}
            aria-pressed={m === mode}
            className="rounded-lg px-2 py-2 text-xs font-medium aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            onClick={() => setMode(m)}
          >
            {m}
          </button>
        ))}
      </div>
      {data.length < 2 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          {money
            ? "Close a position to see balance history."
            : "No closed trades with known risk."}
        </p>
      ) : (
        <div className="h-56 text-xs font-mono">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            {bars ? (
              <BarChart data={buckets}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="label" interval={0} fontSize={10} />
                <YAxis width={26} allowDecimals={false} />
                <Tooltip contentStyle={style} />
                <Bar
                  name="Trades"
                  dataKey="count"
                  fill="var(--primary)"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            ) : (
              <AreaChart
                data={data}
                margin={{ top: 12, right: 14, bottom: 4, left: 0 }}
              >
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis
                  dataKey="index"
                  tickFormatter={(v) => "#" + v}
                  minTickGap={20}
                />
                <YAxis
                  width="auto"
                  tickCount={5}
                  domain={["auto", "auto"]}
                  tickFormatter={format}
                  fontSize={11}
                />
                <Tooltip
                  contentStyle={style}
                  labelFormatter={(_, p) => fmtWallClock(p[0]?.payload.time)}
                  formatter={(v) => format(Number(v))}
                />
                <ReferenceLine
                  y={data[0].value}
                  stroke="currentColor"
                  strokeOpacity={0.4}
                  strokeDasharray="4 4"
                />
                <Area
                  name={mode}
                  dataKey="value"
                  strokeWidth={2.4}
                  stroke={money ? "var(--bt-blue)" : "var(--danger)"}
                  fill={money ? "var(--bt-blue)" : "var(--danger)"}
                  fillOpacity={0.13}
                  baseValue={money ? "dataMin" : 0}
                  type="linear"
                  isAnimationActive={false}
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
      <figcaption className="text-xs text-muted-foreground">
        {money
          ? "Balance by close sequence · " + currency
          : bars
            ? "Trade count by R range · Known risk only"
            : "R below peak by close sequence · Known risk only"}
        {!bars && data.length > 1 && (
          <span className="block mt-1">
            {fmtWallClock(data[0].time)} –{" "}
            {fmtWallClock(data[data.length - 1].time)} · server time
          </span>
        )}
      </figcaption>
    </figure>
  );
}
