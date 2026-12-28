import { it, expect } from "vitest";
import { monitor, type Observation } from "./monitor";
import { policyFor, policySchema } from "./monitor-policy";
import { tradingDayKeyFor } from "./session-boundary";
import type { Terms } from "./catalogue";
const source = "https://ftmo.com/en/trading-objectives/";
const ftmo = {
  sources: [source],
  name: "FTMO Challenge: 1-Step",
  kind: "One-step",
  daily: "3%",
  maximum: "10%",
  phases: [{ target: "10%" }],
} as Terms;
const time = (day: number) => new Date(Date.UTC(2026, 6, day, 12));
const event = (
  day: number,
  amount: string,
  kind = "TRADE_PNL",
  equity?: string,
): Observation => ({ id: String(day), amount, at: time(day), kind, equity });
const percentage = (value: string, reference = "initial") => ({
  value,
  reference,
  percent: true,
});
const fixed = (value: string) => ({ ...percentage(value), percent: false });
it("matches published FTMO one-step daily floors after a gain and a loss, retaining the midnight high", () => {
  const r = monitor(
    policyFor(ftmo, 0),
    "100000",
    [event(1, "2000"), event(2, "-1000")],
    time(3),
  );
  expect(r.days.map((x) => x.dailyFloor)).toEqual([
    "97000.00",
    "99000.00",
    "98000.00",
  ]);
  expect(r.days.map((x) => x.floor)).toEqual([
    "90000.00",
    "92000.00",
    "92000.00",
  ]);
  expect(r.checks[0].status).toBe("Insufficient data");
  expect(r.progress).toBe("10.00");
  expect(r.checks.some((x) => x.name === "Consistency")).toBe(false);
});
it.each([
  ["net", "60.00", "2000.00"],
  ["positive", "50.00", "0.00"],
])("FTMO best-day version %s", (version, value, remaining) => {
  const r = monitor(
    policyFor(ftmo, 0, { version }),
    "100000",
    ["6000", "-2000", "4000", "2000"].map((a, i) => event(i + 1, a)),
    time(4),
  );
  expect(r.checks.find((x) => x.name === "Consistency")).toMatchObject({
    value,
    remaining,
  });
});
it("uses phase two target and distinct opening dates", () => {
  const p = policyFor(
    {
      ...ftmo,
      kind: "Two-step",
      minimum: "4 days per phase",
      phases: [...ftmo.phases, { name: "Verification", target: "5%" }],
    },
    1,
  );
  const r = monitor(
    p,
    "100000",
    [event(1, "0", "OPEN"), event(1, "0", "OPEN"), event(2, "40")],
    time(3),
  );
  expect(r.checks.find((c) => c.name === "Profit target")?.threshold).toBe(
    "5000.00",
  );
  expect(r.checks.find((c) => c.name === "Minimum days")?.value).toBe("1");
});
it.each([
  ["intraday", "115.00"],
  ["eod", "95.00"],
  ["static", "90.00"],
])("drawdown %s compares correct peak and cap", (mode, floor) => {
  const p = policySchema.parse({
    zone: "UTC",
    drawdown: {
      mode,
      peak: "balance",
      basis: "balance",
      amount: fixed("10"),
      cap: "115",
    },
  });
  const r = monitor(p, "100", [event(1, "50"), event(1, "-45")], time(2));
  expect(r.checks[0].threshold).toBe(floor);
  expect(r.violations.length).toBe(mode === "intraday" ? 1 : 0);
});
it("preserves historical violation despite recovery in complete equity samples", () => {
  const p = policySchema.parse({
    zone: "UTC",
    drawdown: {
      mode: "intraday",
      peak: "equity",
      basis: "equity",
      amount: fixed("10"),
    },
  });
  const r = monitor(
    p,
    "100",
    ["130", "119", "117", "131"].map((v) => event(1, "0", "QUOTE", v)),
    time(1),
    true,
  );
  expect(r.status).toBe("Recorded violation");
  expect(r.violations).toHaveLength(1);
  expect(r.floating).toBe("31.00");
});
it("keeps reconciliations separate from realized losses and exact fees", () => {
  const p = policySchema.parse({
    zone: "UTC",
    daily: { amount: percentage("10", "session"), basis: "net" },
    target: { amount: fixed("1"), basis: "net" },
  });
  const r = monitor(
    p,
    "100",
    [
      event(1, "10"),
      event(2, "0.1"),
      event(2, "0.2"),
      event(2, "-0.29", "COMMISSION_FEE"),
      event(2, "-200", "ADJUSTMENT"),
    ],
    time(2),
  );
  expect(r.net).toBe("10.01");
  expect(r.balance).toBe("-89.99");
  expect(r.checks[0].remaining).toBe("11.01");
  expect(r.checks[1].status).toBe("Target reached");
});
it("qualifies profitable days by session total", () => {
  const p = policySchema.parse({
    zone: "UTC",
    days: { method: "profitable", minimum: 2, threshold: 10 },
  });
  expect(
    monitor(
      p,
      "100",
      [event(1, "20"), event(1, "-12"), event(2, "10")],
      time(3),
    ).checks[0].remaining,
  ).toBe("1");
});
it.each([
  ["2026-03-08T20:59Z", "2026-03-07"],
  ["2026-03-08T21:00Z", "2026-03-08"],
  ["2026-11-01T21:59Z", "2026-10-31"],
  ["2026-11-01T22:00Z", "2026-11-01"],
])("New York DST reset %s", (at, date) =>
  expect(tradingDayKeyFor(new Date(at), "America/New_York", 17)).toBe(date),
);
it("Topstep Trading Combine $50k published closing floor and adjusted goal", () => {
  const p = policyFor(
    {
      ...ftmo,
      name: "Trading Combine",
      sources: [
        "https://help.topstep.com/topstep-llc/en/articles/8284197-trading-combine-parameters",
      ],
      currency: "USD",
      phases: [{ name: "Phase 1", target: "$3,000" }],
      maximum: "$2,000",
      method: "End-of-day trailing",
      basis: "Trails closing balance, locks at starting balance",
      consistency: "55% of target",
    },
    0,
  );
  const r = monitor(p, "50000", [event(1, "500"), event(2, "2200")], time(3));
  expect(r.days.map((d) => d.floor)).toEqual([
    "48000.00",
    "48500.00",
    "50000.00",
  ]);
  expect(r.checks.find((x) => x.name === "Profit target")).toMatchObject({
    threshold: "4000.00",
    remaining: "1300.00",
  });
});
