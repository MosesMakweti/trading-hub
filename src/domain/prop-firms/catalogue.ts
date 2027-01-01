import {policySchema} from "./monitor-policy"
import { z } from "zod";

const url = z.url({ protocol: /^https$/ });
const hex = z.string().regex(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i);
export const brand = z.object({
  primary: hex, secondary: hex, accent: hex, surface: hex, text: hex, border: hex,
  angle: z.number(), pattern: z.enum(["orbit","speed","wash"]),
  typography: z.string().nullable(), palette: z.string(), affiliateInfo: url.optional(),
  assets: z.array(z.object({
    kind: z.enum(["icon","dark","light","symbol"]),
    path: z.union([z.string().regex(/^\/api\/prop-mark\/[a-f0-9-]+$/),z.string().regex(/^\/prop-firm-logos\/(library\/)?[\w-]+\.(png|jpg|svg|webp)$/)]),
    source: url, format: z.string(), status: z.enum(["legacy","official","pending"]),
    checked: z.iso.date().optional(),
  })),
});
export type Brand = z.infer<typeof brand>;
export const offer = z.object({
  code: z.string().min(1), description: z.string().min(1),
  verified: z.iso.datetime(), expires: z.iso.datetime(), source: url,
});
export function currentOffer(value: unknown, now: Date) {
  const row = offer.safeParse(value).data;
  return row && new Date(row.verified) <= now && new Date(row.expires) > now ? row : null;
}
export function affiliate(...urls: (string | null)[]) {
  return urls.map(value=>url.safeParse(value).data).find(Boolean) ?? null;
}

const term = z.string().min(1).optional();
const rule = z.object({
  phase: z.string(), label: z.string(), value: z.string().nullable(),
  status: z.enum(["verified","unavailable","unspecified","not-applicable"]),
  method: term, basis: term, reset: term, dynamic: z.boolean().optional(),
  openPositions: z.boolean().optional(), source: url, verified: z.iso.date(),
  effective: z.iso.date().nullish(),
});
// Common terms apply to the listed evaluation phases. Funded terms are separate.
// A version owns the complete graph, including the references for specific exceptions.
export const terms = z.strictObject({
  monitoring:z.array(z.object({phase:z.number().int().positive(),funded:z.boolean(),policy:policySchema})).optional(),
  name: z.string(), market: z.enum(["CFD","FUTURES"]), size: z.number().int().positive(),
  currency: z.string().regex(/^[A-Z]{3}$/), kind: z.enum(["One-step","Two-step","Instant","Evaluation","Funded"]),
  price: z.number().nonnegative().optional(), priceCurrency: z.enum(["USD","EUR"]).optional(), billing: term, purchase: url.optional(),
  sources: z.array(url).min(1), note: term,
  phases: z.array(z.object({name:z.string(),target:z.string().nullable()})),
  minimum: term, period: term, daily: term, maximum: term, method: term, basis: term,
  reset: term, openPositions: z.boolean().optional(), platforms: term, leverage: term,
  contracts: term, news: term, overnight: term, weekend: term, inactivity: term,
  prohibited: term, addons: term, split: term, frequency: term, first: term,
  withdrawal: term, fundedNews: term, refund: term, consistency: term, rules: z.array(rule).optional(),
}).refine(s => s.kind === "Evaluation" || s.phases.length === (s.kind === "Two-step" ? 2 : 1), "Phase mismatch");

export type Terms = z.infer<typeof terms>;
export type Selection = { variantId:string; specificationId:string; action:"log"|"purchase" };

export const sections = {
  "Objectives": { minimum:"Minimum days",period:"Time limit",consistency:"Consistency" },
  "Loss limits": { daily:"Daily loss",maximum:"Maximum loss",method:"Drawdown",basis:"Calculation basis",reset:"Daily reset",openPositions:"Open positions count" },
  "Trading conditions": { platforms:"Platforms",leverage:"Leverage",contracts:"Lots / contracts",news:"News trading",overnight:"Overnight",weekend:"Weekend",inactivity:"Inactivity",prohibited:"Prohibited methods",addons:"Add-ons" },
  "Rewards & withdrawals": { split:"Trader share",first:"First eligibility",frequency:"Payout cycle",withdrawal:"Minimum withdrawal",fundedNews:"Funded news rules",refund:"Refund" },
};

export function matchesSize(size:number, query:string) {
  const q=query.replace(/[$,\s]/g,"").toLowerCase();
  return !!q && (String(size).startsWith(q) || size/1000+"k"===q);
}
