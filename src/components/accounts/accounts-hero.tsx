import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { money as usd } from "./money";
import type { Funding } from "./funding";
import type {
  TradingAccountDTO,
  PerformanceAccountDTO,
} from "@/types/accounts";

export function AccountsHero({
  performance,
  accounts,
  funding,
}: {
  performance: PerformanceAccountDTO;
  accounts: TradingAccountDTO[];
  funding: Funding | null;
}) {
  const brokerage = accounts.filter((a) => a.kind === "PERSONAL_BROKERAGE");
  const brokerTotal = brokerage.reduce((sum, a) => sum + a.currentBalance, 0);
  return (
    <section className="capital-hero" aria-label="Capital overview">
      <div className="growth-banner">
        <div>
          <small>Brokerage capital · USD</small>
          <h2>
            {brokerage.length ? usd(brokerTotal) : "No brokerage accounts"}
          </h2>
          <p>
            {brokerage.length} brokerage · {accounts.length - brokerage.length}{" "}
            prop firm · {accounts.filter((a) => a.status === "ACTIVE").length}{" "}
            active in Accounts
          </p>
          <div className="virtual-line">
            Virtual performance{" "}
            <strong>{usd(performance.currentBalance)}</strong> ·{" "}
            {performance.totalReturnPercent.toFixed(2)}% ·{" "}
            {usd(performance.netProfit)} net
          </div>
        </div>
        {brokerage.length > 0 && <Allocation accounts={brokerage} />}
      </div>
      <div className="glass panel funding-summary">
        <small>Prop Firms · Funded capital</small>
        {!funding ? (
          <p>Funding records unavailable.</p>
        ) : !funding.totals.length ? (
          <p>
            Link a firm in Prop Firms to track funded balances and paid payouts
            by currency.
          </p>
        ) : (
          funding.totals.map((t) => (
            <div key={t.currency}>
              {t.capital == null ? (
                <p>{t.currency} · No funded balance or paid payout recorded</p>
              ) : (
                <>
                  <strong>
                    {t.currency === "USD" ? "USD " : ""}
                    {usd(t.capital, t.currency)}
                  </strong>
                  <p>Lifetime payouts · {usd(t.paid, t.currency)}</p>
                </>
              )}
            </div>
          ))
        )}
        <Link href="/prop-firms">
          Stages, rules & payouts{" "}
          <ArrowUpRight aria-hidden size={15} className="inline-block" />
        </Link>
      </div>
    </section>
  );
}
const SWATCH = [
  "var(--tdm-lime)",
  "#ffffff",
  "#8ec5ee",
  "#b9ddf7",
  "rgb(255 255 255 / 0.55)",
  "rgb(255 255 255 / 0.3)",
];

function Allocation({
  accounts,
}: {
  accounts: { id: string; name: string; currentBalance: number }[];
}) {
  const rows = [...accounts].sort(
    (a, b) => b.currentBalance - a.currentBalance,
  );
  const positive = rows.filter((a) => a.currentBalance > 0);
  const posTotal = positive.reduce((s, a) => s + a.currentBalance, 0);
  return (
    <figure className="min-w-0 rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
      <figcaption className="mb-2 text-xs text-white/70">
        Allocation · positive balances {rows.length > 5 && " · top 5 shown"}
      </figcaption>
      <div
        className="flex h-3 overflow-hidden rounded-full bg-white/10"
        role="img"
        aria-label="Share of broker capital by account"
      >
        {posTotal > 0 &&
          positive.map((a, i) => (
            <div
              key={a.id}
              style={{
                width: `${(a.currentBalance / posTotal) * 100}%`,
                background: SWATCH[Math.min(i, SWATCH.length - 1)],
              }}
              className="h-full border-r-2 border-transparent first:rounded-l-full last:rounded-r-full last:border-r-0"
            />
          ))}
      </div>
      <ul className="mt-3 space-y-1.5 text-xs">
        {rows.slice(0, 5).map((a, i) => (
          <li key={a.id} className="flex items-center gap-2 tabular-nums">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ background: SWATCH[Math.min(i, SWATCH.length - 1)] }}
            />
            <span className="min-w-0 flex-1 truncate text-white/80">
              {a.name}
            </span>
            <span className="money font-semibold">{usd(a.currentBalance)}</span>
            <span className="w-10 text-right text-white/55">
              {a.currentBalance > 0
                ? `${Math.round((a.currentBalance / posTotal) * 100)}%`
                : "—"}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
