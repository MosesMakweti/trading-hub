import D from "decimal.js";
import type { Policy } from "./monitor-policy";
import { tradingDayKeyFor } from "./session-boundary";

type Amount = NonNullable<Policy["target"]>["amount"];
export type Observation = {
  id: string;
  at: Date;
  amount: string;
  kind: string;
  gross?: string;
  equity?: string;
  instrument?: string;
  source?: string;
};
type Status =
  | "Healthy"
  | "Approaching limit"
  | "Critical"
  | "Potential breach"
  | "Recorded violation"
  | "Target reached"
  | "More required"
  | "Insufficient data"
  | "Not applicable";
type Check = {
  name: string;
  status: Status;
  value: string | null;
  threshold: string | null;
  remaining: string | null;
  explanation: string;
  proxy?:boolean;
  unit: string;
};
const zero = new D(0);
const money = (v?: D | null) => v?.toFixed(2) ?? null;
const pct = (n: D, d: D) => n.times(100).div(d);
function resolve(
  a: Amount,
  initial: D,
  session: D,
  balance: D,
  equity: D | null,
) {
  const base = { initial, session, balance, equity }[a.reference];
  return !a.percent
    ? new D(a.value)
    : (base?.times(a.value).div(100).toDecimalPlaces(2) ?? null);
}
export function monitor(
  p: Policy,
  starting: string,
  events: Observation[],
  now: Date,
  complete = false,
) {
  const start = new D(starting),
    checks: Check[] = [];
  const key = (d: Date) => tradingDayKeyFor(d, p.zone ?? null, p.reset / 60);
  const today = key(now);
  const ordered = events
    .filter((e) => e.at <= now)
    .sort((a, b) => +a.at - +b.at);
  const buckets = new Map<string, Observation[]>();
  for (const e of ordered) {
    const day = key(e.at);
    if (!buckets.has(day)) buckets.set(day, []);
    buckets.get(day)!.push(e);
  }
  if (!buckets.has(today)) buckets.set(today, []);
  let balance = start,
    peak = start,
    net = zero,
    gross: D | null = zero,
    equity: D | null = null,
    peakKnown = true;
  const days: {
    date: string;
    start: string;
    end: string;
    profit: string;
    peak: string | null;
    floor: string | null;
    dailyFloor: string | null;
    opened: boolean;
    active: boolean;
    low: string;
  }[] = [];
  const trades: {
    id: string;
    at: string;
    symbol: string;
    net: string;
    balance: string;
    daily: string;
    source: string;
  }[] = [];
  const violations: {
    at: string;
    name: string;
    floor: string;
    value: string;
    status: Status;
  }[] = [];
  let openingNet = zero,
    openingGross: D | null = zero;
  let previousDay = "",
    dayStart = start;
  const measured = (basis: string) =>
    basis === "equity"
      ? equity
      : basis === "net"
        ? net
        : basis === "gross"
          ? gross
          : balance;
  const dd = p.drawdown;
  function risk(daily: boolean): Check {
    const rule = daily ? p.daily : dd;
    const name = daily ? "Daily loss" : "Maximum drawdown";
    const empty = {
      name,
      unit: "currency",
      status: "Insufficient data" as const,
      value: null,
      threshold: null,
      remaining: null,
      explanation: "Missing verified rule parameters or session boundary.",
    };
    if (
      !rule ||
      ((daily || dd?.mode === "eod") && !p.zone) ||
      (!daily && !peakKnown)
    )
      return empty;
    const allowance = resolve(rule.amount, start, dayStart, balance, equity);
    if (!allowance?.gt(0)) return empty;
    const base = daily ? dayStart : peak;
    let floor = base.minus(allowance);
    if (!daily && dd?.lockAtStart) floor = D.min(floor, start);
    if (!daily && dd?.cap) floor = D.min(floor, dd.cap);
    const value = measured(rule.basis);
    const reference = value ?? (rule.basis === "equity" ? balance : null);
    const comparison =
      rule.basis === "net" || rule.basis === "gross"
        ? daily
          ? reference
              ?.minus(
                rule.basis === "net" ? openingNet : (openingGross ?? zero),
              )
              .plus(dayStart)
          : reference?.plus(start)
        : reference;
    const room = comparison?.minus(floor);
    const proxy = rule.basis === "equity" && !equity;
    const used = room && pct(allowance.minus(room), allowance);
    const status: Status =
      !room || !used
        ? "Insufficient data"
        : room.lt(0) || (rule.inclusive && room.eq(0))
          ? complete && !proxy
            ? "Recorded violation"
            : "Potential breach"
          : used.gte(p.critical)
            ? "Critical"
            : used.gte(p.warning)
              ? "Approaching limit"
              : proxy
                ? "Insufficient data"
                : "Healthy";
    return {
      name,
      unit: "currency",
      status,proxy,
      value: money(comparison),
      threshold: money(floor),
      remaining: money(room),
      explanation:
        (daily ? "Session opening" : dd?.mode + " reference") +
        " " +
        money(base) +
        " less " +
        money(allowance) +
        " (" +
        rule.amount.reference +
        "). " +
        (!daily&&floor.lt(base.minus(allowance))?"Trailing floor capped at "+money(floor)+". ":"")+
        (proxy
          ? "Balance proxy only. Floating P&L unknown."
          : rule.basis + " measured."),
    };
  }
  let lastMax: Check | undefined, lastDaily: Check | undefined;
  for (const [date, items] of buckets) {
    if (previousDay && dd?.mode === "eod") {
      const closing = dd.peak === "balance" ? balance : equity;
      if (!closing) peakKnown = false;
      else peak = D.max(peak, closing);
    }
    const seen = new Set<string>();
    openingNet = net;
    openingGross = gross;
    previousDay = date;
    dayStart = balance;
    let profit = zero,
      low = balance,
      opened = false,
      active = false;
    for (const e of items) {
      if (e.kind === "OPEN") {
        opened = true;
        active = true;
        continue;
      }
      balance = balance.plus(e.amount);
      low = D.min(low, balance);
      equity = e.equity != null ? new D(e.equity) : null;
      if (e.kind === "TRADE_PNL" || e.kind === "COMMISSION_FEE") {
        profit = profit.plus(e.amount);
        net = net.plus(e.amount);
        if (e.kind === "TRADE_PNL") {
          active = true;
          gross = e.gross == null ? null : (gross?.plus(e.gross) ?? null);
          trades.push({
            id: e.id,
            at: e.at.toISOString(),
            symbol: e.instrument ?? "Execution",
            net: e.amount,
            balance: balance.toFixed(2),
            daily: profit.toFixed(2),
            source: e.source ?? "Ledger",
          });
        }
      }
      if (dd?.mode === "intraday") {
        const current = dd.peak === "balance" ? balance : equity;
        if (current) peak = D.max(peak, current);
        else peakKnown = false;
      }
      for (const r of [risk(false), risk(true)])
        if (
          r.status === "Potential breach" ||
          r.status === "Recorded violation"
        ) {
          if (seen.has(r.name)) continue;
          seen.add(r.name);
          violations.push({
            name: r.name,
            at: e.at.toISOString(),
            value: r.value!,
            floor: r.threshold!,
            status: r.status,
          });
        }
    }
    lastDaily = risk(true);
    lastMax = risk(false);
    days.push({
      date,
      start: dayStart.toFixed(2),
      end: balance.toFixed(2),
      profit: profit.toFixed(2),
      peak: peakKnown ? peak.toFixed(2) : null,
      floor: lastMax.threshold,
      dailyFloor: lastDaily.threshold,
      opened,
      active,
      low: low.toFixed(2),
    });
  }
  if (lastMax && dd) checks.push(lastMax);
  if (lastDaily && p.daily) checks.push(lastDaily);
  const winners = days.filter((d) => new D(d.profit).gt(0));
  const best = winners.reduce(
    (a, b) => (a && new D(a.profit).gte(b.profit) ? a : b),
    undefined as (typeof days)[number] | undefined,
  );
  const consistency = p.consistency;
  const baseTarget = p.target
    ? resolve(p.target.amount, start, dayStart, balance, equity)
    : null;
  const scaled =
    consistency?.method === "target" && best && p.zone && baseTarget
      ? D.max(
          baseTarget,
          new D(best.profit)
            .times(100)
            .div(consistency.percent)
            .toDecimalPlaces(2, D.ROUND_CEIL),
        )
      : null;
  let progress: string | null = null;
  if (p.target) {
    const target = scaled ?? baseTarget;
    const v = measured(p.target.basis);
    const profit =
      v &&
      (p.target.basis === "balance" || p.target.basis === "equity"
        ? v.minus(start)
        : v);
    if (profit && target?.gt(0)) progress = pct(profit, target).toFixed(2);
    checks.push({
      name: "Profit target",
      unit: "currency",
      value: money(profit),
      threshold: money(target),
      remaining:
        target && profit ? money(D.max(0, target.minus(profit))) : null,
      status:
        !profit || !target
          ? "Insufficient data"
          : profit.gte(target)
            ? "Target reached"
            : "More required",
      explanation:
        (scaled ? "Adjusted for best day. " : "") +
        p.target.basis +
        " progress · " +
        p.target.amount.reference +
        " reference. No automatic promotion.",
    });
  }
  if (consistency) {
    const denominator =
      consistency.method === "target" && baseTarget
        ? baseTarget
        : consistency.method === "positive"
          ? winners.reduce((a, b) => a.plus(b.profit), zero)
          : net;
    const ratio =
      p.zone && best && denominator.gt(0)
        ? pct(new D(best.profit), denominator)
        : null;
    const additional = scaled
      ? D.max(0, scaled.minus(net))
      : best && p.zone
        ? D.max(
            0,
            new D(best.profit)
              .times(100)
              .div(consistency.percent)
              .minus(denominator),
          ).toDecimalPlaces(2, D.ROUND_CEIL)
        : null;
    checks.push({
      name: "Consistency",
      value: money(ratio),
      threshold: String(consistency.percent),
      unit: "%",
      remaining: money(additional),
      status: !ratio
        ? "Insufficient data"
        : scaled
          ? net.gte(scaled)
            ? "Healthy"
            : "More required"
          : ratio.gt(consistency.percent)
            ? "More required"
            : "Healthy",
      explanation: scaled
        ? "Best day ÷ original target. Adjusted target " +
          scaled.toFixed(2) +
          " based on recorded sessions. Verify at daily close."
        : "Best day ÷ " +
          (consistency.method === "positive"
            ? "sum of winning days"
            : "net trading profit") +
          ". Remaining is additional profit if the best day stays unchanged.",
    });
  }
  if (p.days) {
    const rule = p.days;
    const n = days.filter((d) =>
      rule.method === "opened"
        ? d.opened
        : rule.method === "active"
          ? d.active
          : new D(d.profit).gt(0) && new D(d.profit).gte(rule.threshold),
    ).length;
    checks.push({
      name: "Minimum days",
      value: p.zone ? String(n) : null,
      threshold: String(rule.minimum),
      remaining: p.zone ? String(Math.max(0, rule.minimum - n)) : null,
      unit: "days",
      status: !p.zone
        ? "Insufficient data"
        : n >= rule.minimum
          ? "Target reached"
          : "More required",
      explanation: rule.method + " days · threshold " + rule.threshold,
    });
  }
  const priority: Status[] = [
    "Recorded violation",
    "Potential breach",
    "Critical",
    "Approaching limit",
    "Insufficient data",
    "Target reached",
    "More required",
    "Healthy",
  ];
  return {
    asOf: now.toISOString(),
    zone: p.zone ?? "UTC (reporting only)",
    today,
    checks,
    days,
    trades,
    violations,
    progress,
    net: net.toFixed(2),
    balance: balance.toFixed(2),
    equity: money(equity),
    floating: equity ? money(equity.minus(balance)) : null,
    profitable: winners.length,
    best: best?.date ?? null,
    status:
      priority.find(
        (s) =>
          checks.some((c) => c.status === s) ||
          violations.some((v) => v.status === s),
      ) ?? "Insufficient data",
  };
}
