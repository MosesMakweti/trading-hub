"use client";
import { useState } from "react";
import Link from "next/link";
import {
  totals,
  stages,
  type PortfolioNode,
} from "@/domain/prop-firms/portfolio";
import { PropFirmLogo } from "./prop-firm-logo";
import { Balance } from "./manage";
export function cash(n: number | null | undefined, c: string) {
  return n == null
    ? "—"
    : n.toLocaleString("en-US", { style: "currency", currency: c });
}
export function Scale({
  start,
  balance,
  goal,
  floor,
  currency: c,
}: {
  start: number;
  balance: number | null;
  goal?: number | null;
  floor?: number | null;
  currency: string;
}) {
  const low = Math.min(start, floor ?? start, balance ?? start),
    high = Math.max(start, goal ?? start, balance ?? start);
  return (
    <div>
      {high > low && balance != null && (
        <div aria-hidden className="pa-line">
          <i style={{ width: (100 * (balance - low)) / (high - low) + "%" }} />
          <b style={{ left: (100 * (start - low)) / (high - low) + "%" }} />
        </div>
      )}
      <div className="pa-row">
        {[
          ["Loss floor", floor],
          ["Start", start],
          ["Target", goal],
        ].map(([k, v]) => (
          <span key={k}>
            <small>{k}</small>
            {cash(v as number, c)}
          </span>
        ))}
      </div>
    </div>
  );
}
export function Accounts({ nodes }: { nodes: PortfolioNode[] }) {
  const [query, search] = useState("");
  const visible = nodes.filter((n) =>
    [n.company, n.model, n.name, n.market, n.phase]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const active = nodes.filter((n) => ["ACTIVE", "FUNDED"].includes(n.status));
  return (
    <section className="pa">
      <div className="pa-row">
        <h1>Prop Firms</h1>
        <input
          type="search"
          aria-label="Search accounts"
          placeholder="Firm, account or model"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      <div className="pa-panel">
        <div className="pa-row">
          <strong>Payouts vs expenses</strong>
          <span>
            {active.length} active ·{" "}
            {
              active.filter((n) =>
                ["Evaluation", "Verification"].includes(n.stage),
              ).length
            }{" "}
            evaluations · {active.filter((n) => n.stage === "Funded").length}{" "}
            funded
          </span>
        </div>
        {totals(nodes).map((t) => (
          <div key={t.currency} className="pa-row">
            {Object.entries({
              "Account balance": t.balance,
              "Trading P&L": t.pnl,
              "Paid out": t.paid,
              Evaluations: t.evaluation,
              Expenses: t.net == null ? null : t.paid - t.net,
              "Net payouts": t.net,
            }).map(([k, v]) => (
              <span key={k}>
                <small>
                  {k} · {t.currency}
                </small>
                <strong>{cash(v, t.currency)}</strong>
              </span>
            ))}
          </div>
        ))}
        {!!nodes.length && <details><summary>Paid out vs recorded expenses by firm</summary>
        {Array.from(new Set(nodes.map(n=>n.firmId))).map(id=>{
          const group=nodes.filter(n=>n.firmId===id)
          return totals(group).map(t=>{
           const costs=t.net===null?null:t.paid-t.net
           const scale=Math.max(t.paid,costs??0,1)
           return <div className="pa-row" key={id+t.currency}><span>{group[0].company} · {t.currency}<small>{group.length} accounts</small></span>
           <div className="pa-comparison">
           <span><i style={{width:100*t.paid/scale+"%"}}/>Paid {cash(t.paid,t.currency)}</span>
           <span><i style={{width:100*(costs??0)/scale+"%"}}/>Spent {cash(costs,t.currency)}</span></div>
           <span><small>Net payouts</small>{cash(t.net,t.currency)}</span></div>
          })})}</details>}
        <small>
          All accounts · Programme balances are separate from payouts. A dash
          indicates incomplete records.
        </small>
      </div>
      <Link className="pa-btn pa-blue" href="/prop-firms?view=library#discover">
        ＋ Add another account
      </Link>
      {!visible.length && (
        <p>
          {nodes.length
            ? "No matches. Try a different firm or account."
            : "Select a programme to log your first account."}
        </p>
      )}
      {stages.map((stage) => {
        const group = visible.filter((n) => n.stage === stage);
        return group.length ? (
          <section key={stage}>
            <h2>
              {stage} · {group.length}
            </h2>
            <div className="pa-grid">
              {group.map((n) => {
                const c = n.currency;
                return (
                  <article
                    key={n.id}
                    className="pa-panel"
                    style={{
                      backgroundImage:
                        "linear-gradient(155deg," +
                        (n.accent || "#1558c9") +
                        "44,transparent 72%)",
                    }}
                  >
                    <Link href={n.href}>
                      <small>
                        {n.phase} · {n.source} · {n.market}
                      </small>
                      <div className="flex items-center gap-2">
                        <PropFirmLogo
                          name={n.company}
                          logoUrl={n.logo}
                          accentColor={n.accent}
                          className="size-8"
                        />
                        <strong>{n.name} ↗</strong>
                      </div>
                      <small>
                        {n.company} · {n.model} · {cash(n.size, c)}
                      </small>
                    </Link>
                    <div className="pa-row">
                      <span>
                        <small>Account balance</small>
                        <b>{cash(n.balance, c)}</b>
                      </span>
                      <span>
                        <small>Trading P&L</small>
                        {cash(n.pnl, c)}
                      </span>
                    </div>
                    <Scale
                      start={n.level?.start ?? n.size}
                      balance={n.balance}
                      currency={c}
                      {...n.level}
                    />
                    <small>
                      Progress{" "}
                      {n.target == null ? "—" : n.target.toFixed(1) + "%"} ·
                      {n.risk.replaceAll("_"," ")} · Balance room {cash(n.room, c)} · Daily limit {n.daily ?? "—"} ·{" "}
                      {n.activity} trades
                    </small>
                    <div className="pa-row">
                      <Link href={n.href + "?tab=rules"}>Rules</Link>
                      <Link href={n.href + "?tab=trades"}>Trades</Link>
                      {["ACTIVE","FUNDED"].includes(n.status) && (
                        <Balance id={n.id} currency={c} value={n.balance} />
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null;
      })}
    </section>
  );
}
