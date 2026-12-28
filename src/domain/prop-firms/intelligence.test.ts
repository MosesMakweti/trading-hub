import { expect, it } from "vitest";
import type { PropFirmAccountDTO as Account } from "@/types/prop-firms";
import { intelligence } from "./intelligence";
it("keeps currencies, pending amounts and receipts separate and counts accounts once", () => {
  const a = {
    id: "a",
    accountCurrency: "USD",
    stages: [],
    milestones: [],
    payouts: [
      { status: "PAID", traderReceived: 20, paidDate: "2026-01-05" },
      { status: "PAID", traderReceived: 45, paidDate: "2026-01-06" },
      { status: "PROCESSING", netExpected: 23 },
      { status: "REJECTED", netExpected: 100 },
    ],
  } as unknown as Account;
  const r = intelligence([
    a,
    a,
    { ...a, id: "b", accountCurrency: "EUR", payouts: [] },
  ]);
  expect(r.currency).toHaveLength(2);
  expect(r.currency[0]).toMatchObject({
    monthly: [["2026-01", "65.00"]],
    largest: "45.00",
    average: "32.50",
    pending: "23.00",
  });
  expect(r.currency[1].average).toBe("—");
});
