import { portfolioRows } from "@/domain/prop-firms/portfolio";
import { intelligence } from "@/domain/prop-firms/intelligence";
import type { UserPropFirmDTO } from "@/types/prop-firms";
export function Intelligence({ firms }: { firms: UserPropFirmDTO[] }) {
  const rows = portfolioRows(firms);
  if (!rows.length) return null;
  const x = intelligence(rows.map((r) => r.account));
  return (
    <section className="pa-panel my-4 tabular-nums">
      <div className="pa-row">
        <b>Portfolio intelligence</b>
        <small>{x.byMarket.join(" / ")}</small>
      </div>
      {x.currency.map((v) => (
        <div key={v.code}>
          <div className="pa-row">
            <strong>{v.code}</strong>
            <span>Funded allocation {v.capital}</span>
            <span>Pending estimate {v.pending}</span>
            <span>Received · {v.count} payouts</span>
          </div>
          <details>
            <summary>Payout history · {v.code}</summary>
            <div className="pa-row">
              Average {v.average} · Largest {v.largest} · Mean recorded
              evaluation cost {v.fees}
            </div>
            {v.monthly.map(([month, value]) => (
              <div key={month} className="pa-row">
                <time>{month}</time>
                <b>{value}</b>
              </div>
            ))}
            {rows
              .filter((r) => r.account.accountCurrency === v.code)
              .map(({ account, firm, href }) => (
                <a
                  className="pa-row"
                  key={account.id}
                  href={href + "?tab=payouts"}
                >
                  {firm.companyName} · {account.displayName} ·{" "}
                  {account.payouts.filter((p) => p.status === "PAID").length}{" "}
                  received ↗
                </a>
              ))}
          </details>
        </div>
      ))}
      <details>
        <summary>
          Phase outcomes ·{" "}
          {x.resolved
            ? x.passed + " / " + x.resolved + " passed"
            : "No resolved evaluations"}
        </summary>
        <p>
          First-phase passes ÷ passed, failed or breached first phases. Includes
          practice records.
        </p>
        <p>
          Mean days to pass {x.passTime} · Mean days from account opening to
          first receipt {x.first} · Recorded resets {x.resets}
        </p>
        <small>
          Funded allocation is nominal starting capital, not income. Pending
          amounts use expected proceeds or the recorded split, before unknown
          deductions. Currencies remain separate.
        </small>
      </details>
    </section>
  );
}
