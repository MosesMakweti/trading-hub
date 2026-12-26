import { listUserPropFirms } from "@/server/services/prop-firms.service";
import {
  collectAccountIds,
  toUserPropFirmDTO,
} from "@/server/services/prop-firms.mapper";
import {
  getLedgerDerivedBalances,
  getLedgerEventsForAccounts,
} from "@/server/services/account-ledger.service";
import {
  buildOverviewAccountInputs,
  buildOverviewSeries,
  overviewCurrencies,
} from "@/domain/prop-firms/overview-series";
import { RULE_TEMPLATE_BY_KEY } from "@/domain/prop-firms/rule-templates";
import type { StageRuleDTO } from "@/types/prop-firms";

function value(r: StageRuleDTO) {
  const kind =
    RULE_TEMPLATE_BY_KEY[r.ruleKey as keyof typeof RULE_TEMPLATE_BY_KEY]
      ?.inputKind;
  if (kind === "toggle")
    return r.booleanValue == null
      ? "—"
      : r.booleanValue
        ? "Restricted"
        : "Allowed";
  if (kind === "text") return r.textValue || "—";
  return r.numericValue == null
    ? "—"
    : String(r.numericValue) + (kind === "percent" ? "%" : "");
}

// Read the Prop Firms ledger without initiating the legacy migration from Accounts.
export async function loadFunding(userId: string) {
  const rows = await listUserPropFirms(userId);
  const ids = collectAccountIds(rows);
  const [balances, events] = await Promise.all([
    getLedgerDerivedBalances(ids),
    getLedgerEventsForAccounts(ids),
  ]);
  const firms = rows.map((f) => toUserPropFirmDTO(f, new Map(), balances));
  const inputs = buildOverviewAccountInputs(firms, events);
  const totals = overviewCurrencies(inputs).map((currency) => {
    const { summary, hasData } = buildOverviewSeries(inputs, { currency });
    return {
      currency,
      capital: hasData ? summary.currentMasterCapital : null,
      paid: hasData ? summary.lifetimeCumulativePayouts : null,
    };
  });
  const linked = firms.flatMap((f) =>
    f.accounts.map((a) => ({
      id: a.tradingAccountId,
      href: `/prop-firms/${f.id}/accounts/${a.id}`,
      currency: a.accountCurrency,
      firm: f.companyName,
      status: a.archivedAt ? "ARCHIVED" : a.status,
      balance: a.currentBalance,
      equity: a.currentEquity,
      stages: a.stages.map((s) => ({
        name: s.name,
        status: s.status,
        rules: s.rules
          .filter((r) => r.isEnabled)
          .map((r) => ({
            id: r.id,
            name: r.name,
            value: value(r),
            basis: r.measurementBasis,
            period: r.measurementPeriod,
          })),
      })),
      payouts: a.payouts.map((p) => ({
        id: p.id,
        status: p.status,
        date: p.paidDate ?? p.requestedDate,
        amount: p.status === "PAID" ? p.traderReceived : p.grossPayout,
      })),
    })),
  );
  return { totals, linked };
}
export type Funding = Awaited<ReturnType<typeof loadFunding>>;
export type Linked = Funding["linked"][number];
