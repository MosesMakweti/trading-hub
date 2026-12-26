"use client";
import { useState, useRef } from "react";
import { Wallet } from "lucide-react";
import { AccountCard } from "./account-card";
import { PropFirmAccountDialog } from "./prop-firm-account-dialog";
import { BrokerageAccountDialog } from "./brokerage-account-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import type { TradingAccountDTO } from "@/types/accounts";
import type { Linked } from "./funding";

export function AccountsView({
  accounts,
  linked,
}: {
  accounts: TradingAccountDTO[];
  linked?: Linked[];
}) {
  const [kind, setKind] = useState("");
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("");
  const anchor = useRef<HTMLDivElement>(null);
  const links = new Map(linked?.map((a) => [a.id, a]));
  const current = accounts.find((a) => a.id === selected);
  const shown = accounts.filter(
    (a) =>
      (!kind || a.kind === kind) &&
      (!status || a.status === status) &&
      [a.name, a.brokerName, a.propFirmName, links.get(a.id)?.firm].some((x) =>
        x?.toLowerCase().includes(query.trim().toLowerCase()),
      ),
  );
  function select(id: string) {
    setSelected(id);
    requestAnimationFrame(() => {
      anchor.current?.focus({ preventScroll: true });
      anchor.current?.scrollIntoView({ block: "start" });
    });
  }
  function clear() {
    setKind("");
    setStatus("");
    setQuery("");
  }
  return (
    <div className="space-y-4 growth-accounts" ref={anchor} tabIndex={-1}>
      <div className="growth-tools">
        <h2>
          {current ? "Account detail" : `Trading accounts · ${shown.length}`}
        </h2>
        {current ? (
          <>
            <button onClick={() => select("")}>← Portfolio</button>
            <select
              aria-label="Switch account"
              value={selected}
              onChange={(e) => select(e.target.value)}
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ·{" "}
                  {a.brokerName || a.propFirmName || links.get(a.id)?.firm}
                </option>
              ))}
            </select>
          </>
        ) : (
          <>
            <BrokerageAccountDialog mode="create" />
            <PropFirmAccountDialog mode="create" />
          </>
        )}
      </div>
      {current ? (
        <AccountCard
          fundingUnavailable={!linked}
          key={current.id}
          account={current}
          link={links.get(current.id)}
          detailed
        />
      ) : (
        <>
          {accounts.length > 0 && (
            <div className="growth-tools growth-filter">
              <input
                type="search"
                aria-label="Search accounts"
                placeholder="Account, firm or broker"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <select
                aria-label="Account type"
                value={kind}
                onChange={(e) => setKind(e.target.value)}
              >
                <option value="">All types</option>
                <option value="PERSONAL_BROKERAGE">Brokerage</option>
                <option value="PROP_FIRM">Prop firm</option>
              </select>
              <select
                aria-label="Trading account status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">All statuses</option>
                {[...new Set(accounts.map((a) => a.status))].map((s) => (
                  <option key={s} value={s}>
                    {s[0] + s.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
              {(query || kind || status) && (
                <button onClick={clear}>Clear filters</button>
              )}
            </div>
          )}
          {shown.length ? (
            <div className="portfolio-grid">
              {shown.map((a) => (
                <AccountCard
                  fundingUnavailable={!linked}
                  key={a.id}
                  account={a}
                  link={links.get(a.id)}
                  onOpen={() => select(a.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Wallet}
              title={
                accounts.length
                  ? "No matching accounts"
                  : "Add your first trading account"
              }
              description={
                accounts.length
                  ? "Clear the filters to see your full portfolio."
                  : "Choose brokerage for a personal account or prop firm for a challenge or funded account."
              }
            />
          )}
        </>
      )}
    </div>
  );
}
