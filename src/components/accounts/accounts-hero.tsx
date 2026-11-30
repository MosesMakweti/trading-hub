import { Landmark } from "lucide-react";

import { HeroStat, HeroStatGrid, ModuleHero } from "@/components/brand/module-hero";

const usd = (n: number) => `${n < 0 ? "−" : ""}${Math.abs(n).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })}`;

/**
 * Accounts hero — wealth-management overview that keeps the two financial
 * sources apart, exactly as the rest of the app does:
 *   • Performance Account — the VIRTUAL track record (labelled as such)
 *   • Broker capital — the sum of real personal-brokerage ledger balances
 * They are never added together. The allocation bar splits broker capital
 * only, by account.
 */
export function AccountsHero({
  performance,
  brokerage,
  propAccountCount,
}: {
  performance: { currentBalance: number; netProfit: number; totalReturnPercent: number };
  brokerage: { id: string; name: string; currentBalance: number }[];
  propAccountCount: number;
}) {
  const brokerTotal = brokerage.reduce((s, a) => s + a.currentBalance, 0);
  return (
    <ModuleHero
      scene="vault"
      eyebrow="Capital & accounts"
      icon={Landmark}
      title="My Accounts"
      description="Your virtual Performance Account and your real broker capital — tracked side by side, never mixed."
      aside={brokerage.length > 0 ? <Allocation accounts={brokerage} total={brokerTotal} /> : undefined}
    >
      <HeroStatGrid>
        <HeroStat
          label="Performance Account · virtual"
          value={usd(performance.currentBalance)}
          size="xl"
          caption={
            <span className={performance.netProfit > 0 ? "text-[#7ee2b8]" : performance.netProfit < 0 ? "text-[#ff9a94]" : undefined}>
              {performance.netProfit >= 0 ? "+" : ""}
              {performance.totalReturnPercent.toFixed(2)}% · {performance.netProfit >= 0 ? "+" : "−"}
              {usd(Math.abs(performance.netProfit))}
            </span>
          }
        />
        <HeroStat label="Broker capital" value={brokerage.length ? usd(brokerTotal) : "—"} size="lg" caption={`${brokerage.length} brokerage account${brokerage.length === 1 ? "" : "s"}`} />
        <HeroStat label="Prop accounts" value={propAccountCount} tone="muted" caption="see Prop Firms" />
      </HeroStatGrid>
    </ModuleHero>
  );
}

const SWATCH = ["var(--tdm-lime)", "#ffffff", "#8ec5ee", "#b9ddf7", "rgb(255 255 255 / 0.55)", "rgb(255 255 255 / 0.3)"];

function Allocation({ accounts, total }: { accounts: { id: string; name: string; currentBalance: number }[]; total: number }) {
  const rows = [...accounts].sort((a, b) => b.currentBalance - a.currentBalance);
  const positive = rows.filter((a) => a.currentBalance > 0);
  const posTotal = positive.reduce((s, a) => s + a.currentBalance, 0);
  return (
    <figure className="w-[21rem] rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
      <figcaption className="mb-2 text-[11px] tracking-[0.12em] text-white/70 uppercase">Broker capital allocation</figcaption>
      <div className="flex h-3 overflow-hidden rounded-full bg-white/10" role="img" aria-label="Share of broker capital by account">
        {posTotal > 0 &&
          positive.map((a, i) => (
            <div key={a.id} style={{ width: `${(a.currentBalance / posTotal) * 100}%`, background: SWATCH[Math.min(i, SWATCH.length - 1)] }} className="h-full border-r-2 border-transparent first:rounded-l-full last:rounded-r-full last:border-r-0" />
          ))}
      </div>
      <ul className="mt-3 space-y-1.5 text-xs">
        {rows.slice(0, 5).map((a, i) => (
          <li key={a.id} className="flex items-center gap-2 tabular-nums">
            <span className="size-2 shrink-0 rounded-full" style={{ background: SWATCH[Math.min(i, SWATCH.length - 1)] }} />
            <span className="min-w-0 flex-1 truncate text-white/80">{a.name}</span>
            <span className="money font-semibold">{usd(a.currentBalance)}</span>
            <span className="w-10 text-right text-white/55">{total > 0 && a.currentBalance > 0 ? `${Math.round((a.currentBalance / posTotal) * 100)}%` : "—"}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
