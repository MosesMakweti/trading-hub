import { it, expect } from "vitest";
import { edgeStats } from "./edge";
const trade = {
  dateKey: "2025-01-01",
  entryTime: "09:30",
  assetSymbol: "EURUSD",
  outcome: "WIN" as const,
  realizedR: 2,
};
it("uses settled R only, including breakevens and the initial peak", () => {
  expect(
    edgeStats([
      trade,
      { ...trade, entryTime: "08:10", outcome: "LOSS", realizedR: -1 },
      { ...trade, outcome: "BREAKEVEN", realizedR: 0 },
      { ...trade, outcome: "CANCELLED" },
      { ...trade, outcome: "PENDING" },
    ]),
  ).toMatchObject({ count: 3, net: 1, mean: 1 / 3, drawdown: 1, factor: 2 });
});
it("keeps unavailable metrics distinct from zero", () => {
  expect(edgeStats([{ ...trade, realizedR: null }])).toMatchObject({
    count: 0,
    rate: null,
    net: null,
    mean: null,
    factor: null,
    drawdown: null,
  });
  expect(edgeStats([trade]).factor).toBeNull();
});
