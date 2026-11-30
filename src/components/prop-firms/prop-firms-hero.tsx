import type { ReactNode } from "react";
import { Building2 } from "lucide-react";

import { HeroStat, HeroStatGrid, ModuleHero } from "@/components/brand/module-hero";
import type { AggregateMetrics } from "@/domain/prop-firms/metrics";

const usd = (n: number, signed = false) => {
  const s = Math.abs(n).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  return n < 0 ? `−${s}` : signed && n > 0 ? `+${s}` : s;
};

/**
 * Prop Firms hero — the capital-management overview. Figures are the SAME
 * `aggregateAccounts` metrics the MarketOverview below renders (for the
 * selected market), so the hero and the body cannot disagree. "At risk" is the
 * honest balance-below-start proxy documented on AggregateMetrics, not a rule
 * engine verdict, and is labelled as such.
 */
export function PropFirmsHero({ metrics, passRatePercent, subtitle, actions }: { metrics: AggregateMetrics; passRatePercent: number | null; subtitle: string; actions: ReactNode }) {
  const m = metrics;
  return (
    <ModuleHero
      scene="floor"
      eyebrow="Capital management"
      icon={Building2}
      title="Prop Firms"
      description={subtitle}
      actions={actions}
      aside={<Pipeline challenges={m.activeChallengeCount} funded={m.fundedCount} atRisk={m.atRiskCount} breached={m.breachedCount} passRate={passRatePercent} />}
    >
      <HeroStatGrid>
        <HeroStat label="Payouts received" value={usd(m.totalPayoutsReceived)} size="xl" tone={m.totalPayoutsReceived > 0 ? "highlight" : "default"} caption={`${usd(m.totalCosts)} spent on accounts`} />
        <HeroStat label="Net prop profit" value={usd(m.netPropFirmProfit, true)} tone={m.netPropFirmProfit > 0 ? "profit" : m.netPropFirmProfit < 0 ? "loss" : "muted"} caption={m.traderInvestmentRoiPercent == null ? undefined : `${m.traderInvestmentRoiPercent.toFixed(0)}% on investment`} />
        <HeroStat label="Funded" value={m.fundedCount} tone="muted" caption={`${m.activeAccountCount} active accounts`} />
      </HeroStatGrid>
    </ModuleHero>
  );
}

function Pipeline({ challenges, funded, atRisk, breached, passRate }: { challenges: number; funded: number; atRisk: number; breached: number; passRate: number | null }) {
  const stages = [
    { label: "In challenge", n: challenges, color: "#b9ddf7" },
    { label: "Funded", n: funded, color: "var(--tdm-lime)" },
    { label: "Below start", n: atRisk, color: "#ffd38a" },
    { label: "Breached", n: breached, color: "#ff9a94" },
  ];
  const max = Math.max(1, ...stages.map((s) => s.n));
  return (
    <figure className="w-[21rem] rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
      <figcaption className="mb-3 flex items-baseline justify-between text-[11px] tracking-[0.12em] text-white/70 uppercase">
        <span>Funding pipeline</span>
        {passRate != null && <span className="tracking-normal normal-case tabular-nums">{passRate.toFixed(0)}% pass rate</span>}
      </figcaption>
      <ul className="space-y-2">
        {stages.map((s) => (
          <li key={s.label} className="grid grid-cols-[6.5rem_1fr_1.5rem] items-center gap-2 text-xs">
            <span className="text-white/75">{s.label}</span>
            <span className="h-2 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full rounded-full" style={{ width: `${(s.n / max) * 100}%`, background: s.color }} />
            </span>
            <span className="text-right font-semibold tabular-nums">{s.n}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[10px] text-white/50">“Below start” = balance under its starting balance, not a rule verdict.</p>
    </figure>
  );
}
