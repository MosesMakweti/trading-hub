import type { Terms } from "./catalogue";
import Decimal from "decimal.js";
// Reference levels only. Never infer a trailing floor, daily reset or breach.
export function objective(
  s: Terms | undefined,
  index: number,
  start: number,
  balance: number | null,
) {
  function amount(value?: string | null) {
    if (!value) return null;
    if (/^\d+(\.\d+)?%$/.test(value))
      return new Decimal(start)
        .times(value.slice(0, -1))
        .div(100)
        .toDecimalPlaces(2)
        .toNumber();
    if (/^\$[\d,]+(\.\d+)?$/.test(value) && s?.currency === "USD")
      return Number(value.slice(1).replaceAll(",", ""));
    return null;
  }
  const phase = s?.phases[index];
  const target = amount(phase?.target);
  const max =
    phase && s?.method === "Static" && !s.note ? amount(s.maximum) : null;
  const floor = max == null ? null : start - max;
  return {
    start,
    floor,
    goal: target ? start + target : null,
    amount: target,
    remaining:
      balance != null && target ? Math.max(0, start + target - balance) : null,
    percent:
      balance != null && target ? ((balance - start) / target) * 100 : null,
    room:
      balance != null && floor != null ? Math.max(0, balance - floor) : null,
  };
}
