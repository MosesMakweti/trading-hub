import { BarChart3 } from "lucide-react";

import { HeroStat, HeroStatGrid, ModuleHero } from "@/components/brand/module-hero";

const r = (n: number | null, digits = 2) => (n == null ? "—" : `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toFixed(digits)}R`);

/**
 * Analytics hero — headline figures from the canonical, R-primary dataset
 * (the same `canonical.overview` every section below reads), plus an outcome
 * ring of the finalized trades. No figure here is computed differently from
 * the page body.
 */
export function AnalyticsHero({
  overview,
  rangeLabel,
}: {
  overview: {
    totalExecutedTrades: number;
    winningTrades: number;
    losingTrades: number;
    breakevenTrades: number;
    pendingTrades: number;
    totalRealizedR: number;
    winRate: number | null;
    expectancy: number | null;
    profitFactor: number | null;
  };
  rangeLabel: string;
}) {
  const o = overview;
  return (
    <ModuleHero
      scene="terrain"
      eyebrow="Financial intelligence"
      icon={BarChart3}
      title="Analytics"
      description={`How, why and when you perform — ${rangeLabel}.`}
      aside={<OutcomeRing wins={o.winningTrades} losses={o.losingTrades} breakeven={o.breakevenTrades} pending={o.pendingTrades} />}
    >
      <HeroStatGrid>
        <HeroStat label="Realised R" value={r(o.totalRealizedR)} size="xl" tone={o.totalRealizedR > 0 ? "highlight" : o.totalRealizedR < 0 ? "loss" : "default"} caption={`${o.totalExecutedTrades} executed trades`} />
        <HeroStat label="Win rate" value={o.winRate == null ? "—" : `${o.winRate.toFixed(0)}%`} />
        <HeroStat label="Expectancy" value={r(o.expectancy)} tone={o.expectancy == null ? "muted" : o.expectancy >= 0 ? "profit" : "loss"} caption="per trade" />
        <HeroStat label="Profit factor" value={o.profitFactor == null ? "—" : o.profitFactor.toFixed(2)} tone="muted" />
      </HeroStatGrid>
    </ModuleHero>
  );
}

function OutcomeRing({ wins, losses, breakeven, pending }: { wins: number; losses: number; breakeven: number; pending: number }) {
  const total = wins + losses + breakeven;
  const R = 46;
  const C = 2 * Math.PI * R;
  const segs = [
    { n: wins, color: "var(--tdm-lime)", label: "Wins" },
    { n: losses, color: "#ff9a94", label: "Losses" },
    { n: breakeven, color: "rgb(255 255 255 / 0.55)", label: "Breakeven" },
  ];
  let offset = 0;
  return (
    <figure className="flex items-center gap-5 rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
      <svg viewBox="0 0 120 120" className="size-28 -rotate-90" role="img" aria-label={`${wins} wins, ${losses} losses, ${breakeven} breakeven`}>
        <circle cx={60} cy={60} r={R} fill="none" stroke="white" strokeOpacity={0.12} strokeWidth={12} />
        {total > 0 &&
          segs.map((s) => {
            const len = (s.n / total) * C;
            const el = <circle key={s.label} cx={60} cy={60} r={R} fill="none" stroke={s.color} strokeWidth={12} strokeDasharray={`${Math.max(0, len - 2)} ${C}`} strokeDashoffset={-offset} />;
            offset += len;
            return el;
          })}
      </svg>
      <figcaption className="space-y-1.5 text-xs">
        <div className="text-[11px] tracking-[0.12em] text-white/70 uppercase">Outcomes</div>
        {segs.map((s) => (
          <div key={s.label} className="flex items-center gap-2 tabular-nums">
            <span className="size-2 rounded-full" style={{ background: s.color }} />
            <span className="w-16 text-white/75">{s.label}</span>
            <span className="font-semibold">{s.n}</span>
          </div>
        ))}
        {pending > 0 && <div className="text-white/55 tabular-nums">{pending} pending</div>}
      </figcaption>
    </figure>
  );
}
