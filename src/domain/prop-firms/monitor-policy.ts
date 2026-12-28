import { z } from "zod";
import type { Terms } from "./catalogue";
const unit = z.enum(["initial", "session", "balance", "equity"]);
const amount = z.object({
  value: z.string().regex(/^\d+(\.\d+)?$/),
  percent: z.boolean(),
  reference: unit,
});
const basis = z.enum(["balance", "equity", "net", "gross"]);
const limit = z.object({
  amount,
  basis,
  inclusive: z.boolean().default(false),
});
export const policySchema = z
  .object({
    zone: z
      .string()
      .refine((v) => {
        try {
          new Intl.DateTimeFormat("en", { timeZone: v });
          return true;
        } catch {
          return false;
        }
      })
      .optional(),
    reset: z.number().int().min(0).max(1439).default(0),
    target: z.object({ amount, basis }).optional(),
    daily: limit.optional(),
    drawdown: limit
      .extend({
        mode: z.enum(["static", "intraday", "eod"]),
        peak: z.enum(["equity", "balance"]),
        lockAtStart: z.boolean().optional(),
        cap: z
          .string()
          .regex(/^\d+(\.\d+)?$/)
          .optional(),
      })
      .optional(),
    consistency: z
      .object({
        method: z.enum(["net", "positive", "target"]),
        percent: z.number().positive().max(100),
      })
      .optional(),
    days: z
      .object({
        method: z.enum(["opened", "active", "profitable"]),
        minimum: z.number().int().positive(),
        threshold: z.number().nonnegative().default(0),
      })
      .optional(),
    warning: z.number().min(0).max(100).default(70),
    critical: z.number().min(0).max(100).default(90),
  })
  .refine((p) => p.critical >= p.warning);
export type Policy = z.infer<typeof policySchema>;
export function threshold(raw?: string | null, currency = "USD") {
  const text = raw?.trim();
  if (!text) return;
  const pct = text.endsWith("%");
  if (!pct && (!text.startsWith("$") || currency !== "USD")) return;
  const value = pct ? text.slice(0, -1) : text.slice(1).replaceAll(",", "");
  if (/^\d+(\.\d+)?$/.test(value) && Number(value) > 0)
    return { value, percent: pct, reference: "initial" as const };
}
// Decode only reviewed snapshot formats. A marketing percentage alone does not identify a boundary or denominator.
export function policyFor(
  s: Terms,
  index: number,
  options: {
    zone?: string | null;
    reset?: number;
    version?: string | null;
    funded?: boolean;
  } = {},
): Policy {
  const phase = s.phases[index];
  const ftmo =
    s.sources.includes("https://ftmo.com/en/trading-objectives/") &&
    s.name.startsWith("FTMO Challenge:");
  const stellar =
    s.name.startsWith("Stellar ") &&
    s.sources.some((u) => new URL(u).hostname.endsWith(".fundednext.com"));
  const zone = ftmo
    ? "Europe/Prague"
    : s.reset === "00:00 UTC"
      ? "UTC"
      : (options.zone ?? undefined);
  const custom = s.monitoring?.find(
    (x) => x.phase === index + 1 && x.funded === Boolean(options.funded),
  );
  if (custom) return policySchema.parse(custom.policy);
  const funded = options.funded;
  const common = !!phase && !funded;
  const target = common ? threshold(phase.target, s.currency) : undefined;
  const maximum = threshold(
    common
      ? s.maximum
      : s.rules
          ?.find(
            (r) =>
              funded &&
              r.phase === "Funded" &&
              r.status === "verified" &&
              r.label === "Maximum loss",
          )
          ?.value?.split(" ")[0],
    s.currency,
  );
  const daily = threshold(
    common
      ? s.daily
      : s.rules?.find(
          (r) =>
            funded &&
            r.phase === "Funded" &&
            r.status === "verified" &&
            r.label === "Daily loss",
        )?.value,
    s.currency,
  );
  if (
    common &&
    s.name === "Trading Combine" &&
    s.sources.includes(
      "https://help.topstep.com/topstep-llc/en/articles/8284197-trading-combine-parameters",
    ) &&
    s.method === "End-of-day trailing" &&
    s.consistency === "55% of target" &&
    s.basis === "Trails closing balance, locks at starting balance" &&
    maximum &&
    target
  ) {
    return policySchema.parse({
      zone: "America/Chicago",
      reset: 15 * 60 + 10,
      days: s.minimum==="2 days"?{method:"active",minimum:2}:undefined,
      target: { amount: target, basis: "balance" },
      drawdown: {
        amount: maximum,
        basis: "equity",
        mode: "eod",
        peak: "balance",
        inclusive: true,
        lockAtStart: true,
      },
      consistency: { method: "target", percent: 55 },
    });
  }
  const one = ftmo && s.kind === "One-step";
  const minimum = common && s.minimum?.match(/^(\d+) days per phase$/);
  return policySchema.parse({
    zone,
    reset: ftmo || s.reset?.startsWith("00:00") ? 0 : (options.reset ?? 0),
    target: target && { amount: target, basis: "balance" },
    daily:
      (ftmo || stellar) && daily
        ? { amount: daily, basis: "equity" }
        : undefined,
    drawdown:
      maximum && (ftmo || (stellar && s.method === "Static"))
        ? {
            amount: maximum,
            basis: "equity",
            mode: one ? "eod" : "static",
            peak: "balance",
          }
        : undefined,
    days:
      minimum && (ftmo || stellar)
        ? { minimum: Number(minimum[1]), method: "opened" }
        : undefined,
    consistency:
      one && common && options.version
        ? { method: options.version, percent: 50 }
        : undefined,
  });
}
