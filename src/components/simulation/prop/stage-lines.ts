import type { FirmModel } from "@/domain/simulation/firm-model";
import { fmtMoney } from "../format";

type Loss = FirmModel["phases"][number]["dailyLoss"];
type Max = FirmModel["phases"][number]["maxLoss"];
const ref = { INITIAL_BALANCE: "of the starting balance, from the day's start", DAY_START_BALANCE: "of the day's starting balance", DAY_START_HIGHER: "of the higher of the day's starting balance and equity" };
const dl = (d: Loss) => (d ? `Daily loss ${d.limitPercent}% ${ref[d.reference]} (${d.basis === "EQUITY" ? "equity, incl. floating" : "closed balance"})` : null);
const ml = (m: Max) =>
  m ? `Maximum loss ${m.limitPercent}% — ${{ STATIC: "static from the start", EOD_TRAILING: "trailing the highest end-of-day value", INTRADAY_TRAILING: "trailing the highest value at any minute" }[m.model]}${m.trailingLockAtStart ? ", stops at the starting balance" : ""} (${m.basis === "EQUITY" ? "equity" : "balance"})` : null;

/** Every rule of a stage, in plain words. */
export function stageLines(m: FirmModel, i: number): string[] {
  if (i < m.phases.length) {
    const p = m.phases[i];
    return [
      `Profit target ${p.profitTargetPercent}%`,
      p.minTradingDays ? `At least ${p.minTradingDays} trading days` : null,
      p.maxCalendarDays ? `Within ${p.maxCalendarDays} calendar days` : "No time limit",
      p.consistencyMaxDayPercent ? `Best day at most ${p.consistencyMaxDayPercent}% of profit` : null,
      dl(p.dailyLoss),
      ml(p.maxLoss),
      !p.holding.allowOvernight ? "No positions through the daily reset" : !p.holding.allowWeekend ? "No positions over the weekend" : null,
      p.limits.maxQuantityPerPosition ? `Max ${p.limits.maxQuantityPerPosition} lots per position` : null,
    ].filter((x): x is string => !!x);
  }
  const f = m.funded;
  return [
    dl(f.dailyLoss),
    ml(f.maxLoss),
    `${f.payout.profitSplitPercent}% profit split; first payout after ${f.payout.firstPayoutAfterDays} days, then every ${f.payout.cycleDays}`,
    f.payout.minPayoutAmount ? `Minimum payout ${fmtMoney(f.payout.minPayoutAmount, m.currency)}` : null,
    f.payout.maxPayoutAmount ? `Maximum payout ${fmtMoney(f.payout.maxPayoutAmount, m.currency)}` : null,
    f.payout.profitBufferPercent ? `${f.payout.profitBufferPercent}% profit buffer stays in the account` : null,
    f.consistencyMaxDayPercent ? `Best day at most ${f.consistencyMaxDayPercent}% of profit` : null,
    !f.holding.allowOvernight ? "No positions through the daily reset" : !f.holding.allowWeekend ? "No positions over the weekend" : null,
  ].filter((x): x is string => !!x);
}
