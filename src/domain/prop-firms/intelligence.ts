import Decimal from "decimal.js";
import type { PropFirmAccountDTO as Account } from "@/types/prop-firms";
const sum = (values: number[]) =>
  values.reduce((n, x) => n.plus(x), new Decimal(0));
const mean = (values: number[]) =>
  values.length ? sum(values).div(values.length).toFixed(2) : "—";
export function intelligence(input: Account[]) {
  const accounts = [...new Map(input.map((a) => [a.id, a])).values()];
  const resolved = accounts.flatMap((a) =>
    a.stages.filter(
      (s) =>
        s.type === "PHASE_1" &&
        ["PASSED", "FAILED", "BREACHED"].includes(s.status),
    ),
  );
  const passed = resolved.filter((s) => s.status === "PASSED");
  const funded = accounts.filter(
    (a) =>
      a.status === "FUNDED" ||
      (a.status === "ACTIVE" &&
        a.acquisition !== "VIRTUAL" &&
        a.stages.some(
          (s) =>
            s.status === "ACTIVE" &&
            ["MASTER_FUNDED", "PAYOUT_ELIGIBLE"].includes(s.type),
        )),
  );
  const days = (start: string | null, end: string | null) =>
    start && end && Date.parse(end) >= Date.parse(start)
      ? [(Date.parse(end) - Date.parse(start)) / 86400000]
      : [];
  const currency = [...new Set(accounts.map((a) => a.accountCurrency))].map(
    (code) => {
      const rows = accounts.filter((a) => a.accountCurrency === code);
      const payouts = rows.flatMap((a) => a.payouts);
      const received = payouts.filter((p) => p.status === "PAID");
      const pending = payouts.filter((p) =>
        ["REQUESTED", "APPROVED", "UNDER_REVIEW", "PROCESSING"].includes(
          p.status,
        ),
      );
      const amounts = received.map((p) => p.traderReceived);
      const monthly = new Map<string, Decimal>();
      for (const p of received) {
        const month = p.paidDate?.slice(0, 7) ?? "Undated";
        monthly.set(
          month,
          (monthly.get(month) ?? new Decimal(0)).plus(p.traderReceived),
        );
      }
      const fees = rows
        .filter(
          (a) =>
            a.purchasePrice != null &&
            ["ONE_PHASE", "TWO_PHASE", "THREE_PHASE"].includes(a.modelType),
        )
        .map((a) =>
          Decimal.max(
            0,
            new Decimal(a.purchasePrice!).minus(a.discount ?? 0),
          ).toNumber(),
        );
      return {
        code,
        capital: sum(
          funded
            .filter((a) => a.accountCurrency === code)
            .map(
              (a) =>
                a.stages.find((s) => s.status === "ACTIVE")?.startingBalance ??
                a.accountSize,
            ),
        ).toFixed(2),
        pending: sum(
          pending.map((p) => p.netExpected ?? p.traderReceived),
        ).toFixed(2),
        average: mean(amounts),
        largest: amounts.length ? Decimal.max(...amounts).toFixed(2) : "—",
        fees: mean(fees),
        monthly: [...monthly]
          .sort()
          .reverse()
          .map(([month, v]) => [month, v.toFixed(2)]),
        count: received.length,
      };
    },
  );
  const byMarket = [...new Set(accounts.map((a) => a.marketCategory))].map(
    (m) => m + " · " + accounts.filter((a) => a.marketCategory === m).length,
  );
  const first = accounts.flatMap((a) =>
    days(
      a.purchaseDate ?? a.createdAt,
      a.payouts
        .filter((p) => p.status === "PAID" && p.paidDate)
        .map((p) => p.paidDate!)
        .sort()[0],
    ),
  );
  return {
    currency,
    byMarket,
    passed: passed.length,
    resolved: resolved.length,
    passTime: mean(passed.flatMap((s) => days(s.startDate, s.completionDate))),
    first: mean(first),
    resets: accounts.flatMap((a) =>
      a.milestones.filter((m) => m.type === "STAGE_RESET"),
    ).length,
  };
}
