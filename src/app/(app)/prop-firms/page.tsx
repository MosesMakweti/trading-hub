import Link from "next/link";
import { portfolioRows } from "@/domain/prop-firms/portfolio";
import { loadPortfolio } from "@/server/services/prop-portfolio.service";
import { PortfolioMap } from "@/components/prop-firms/portfolio-map";
import "@/components/prop-firms/portfolio.css";
import { requireUser } from "@/server/guards";
import { ensureLegacyPropFirmsMigrated } from "@/server/services/prop-firms-migration.service";
import { listActiveDirectoryEntries } from "@/server/services/prop-firm-directory.service";
import { listUserPropFirms } from "@/server/services/prop-firms.service";
import { listMediaForOwners } from "@/server/services/media.service";
import { collectAccountIds, collectEvidenceOwnerIds, toUserPropFirmDTO } from "@/server/services/prop-firms.mapper";
import { getLedgerDerivedBalances, getLedgerEventsForAccounts } from "@/server/services/account-ledger.service";
import { FadeIn } from "@/components/shared/motion";
import { PropFirmsView } from "@/components/prop-firms/prop-firms-view";
import { buildOverviewAccountInputs } from "@/domain/prop-firms/overview-series";
import type { DirectoryEntryDTO } from "@/types/prop-firms";

export default async function PropFirmsPage({
  searchParams,
}: {
  searchParams: Promise<{ market?: string; view?: string }>;
}) {
  const user = await requireUser();
  const { market, view } = await searchParams;
  const initialMarket = market === "FUTURES" ? "FUTURES" : "CFD";

  // Lazy, idempotent — wraps any pre-existing PROP_FIRM TradingAccount that
  // isn't yet paired with a PropFirmAccount into a "Migrated Accounts" firm.
  // No-ops once every legacy account has been migrated.
  await ensureLegacyPropFirmsMigrated(user.id);

  const [directory, firms] = await Promise.all([
    listActiveDirectoryEntries(),
    listUserPropFirms(user.id),
  ]);

  // One batched query for every certificate/evidence file across every
  // milestone and payout, rather than N+1 per-item requests. Same for
  // ledger-derived balances (currentBalance is never trusted from the
  // stored column here — see prop-firms.mapper.ts).
  const accountIds = collectAccountIds(firms);
  const [mediaByOwnerId, ledgerBalanceByAccountId, ledgerEventsByAccount] = await Promise.all([
    listMediaForOwners(user.id, "PROP_FIRM_MILESTONE", collectEvidenceOwnerIds(firms)),
    getLedgerDerivedBalances(accountIds),
    getLedgerEventsForAccounts(accountIds),
  ]);

  const directoryDtos: DirectoryEntryDTO[] = directory.map((d) => ({
    id: d.id,
    companyName: d.companyName,
    slug: d.slug,
    logoUrl: d.logoUrl,
    markets: d.markets,
    website: d.website,
    accentColor: d.accentColor,
  }));

  const firmDtos = firms.map((f) => toUserPropFirmDTO(f, mediaByOwnerId, ledgerBalanceByAccountId));

  const selected = view === "map" || view === "certificates" ? view : "accounts";
  const tabs = <nav className="pm-nav" aria-label="Prop firm portfolio">
    {(["accounts","certificates","map"] as const).map(key=>
      <Link key={key} prefetch={false} aria-current={selected===key?"page":undefined}
        href={"/prop-firms?view="+key+"&market="+initialMarket}>
        {key[0].toUpperCase()+key.slice(1)}
      </Link>)}
  </nav>;

  if(selected==="map"){
    return <div className="mx-auto max-w-7xl"><h1 className="text-2xl font-semibold">Portfolio map</h1>
      {tabs}<PortfolioMap nodes={await loadPortfolio(user.id,firmDtos)}/></div>;
  }
  if(selected==="certificates"){
    const documents=portfolioRows(firmDtos).flatMap(({firm,account,href})=>
      [...account.milestones.map(m=>({label:m.title||m.type.replaceAll("_"," "),docs:m.documents})),
       ...account.payouts.map(p=>({label:"Payout · "+p.status,docs:p.documents}))]
      .flatMap(({label,docs})=>docs.map(doc=>({doc,label,firm,account,href}))));
    return <div className="mx-auto max-w-7xl">
      <h1 className="text-2xl font-semibold">Certificates & evidence</h1>{tabs}
      <p className="mb-4 text-sm text-muted-foreground">Documents attached to milestones and payouts, including supporting evidence.</p>
      {documents.length?<div className="pm-docs">{documents.map(({doc,label,firm,account,href})=>
        <article key={doc.id}>
          <p>{firm.companyName} · {label}</p>
          <a href={doc.url} target="_blank" rel="noreferrer">{doc.caption||doc.fileName} ↗</a>
          <Link href={href}>{account.displayName} →</Link>
        </article>)}</div>:<p className="pm-empty">No milestone or payout documents yet. Attach evidence in an account workspace.</p>}
    </div>;
  }

  // Per-account inputs for the weekly Overview chart (master capital +
  // cumulative payouts). Pure client-side filtering by market/date happens in
  // the view; the raw ledger events travel with each account.
  const overviewAccounts = buildOverviewAccountInputs(firmDtos, ledgerEventsByAccount);

  return (
    <FadeIn className="mx-auto max-w-7xl">
      {tabs}
      <PropFirmsView
        directory={directoryDtos}
        firms={firmDtos}
        initialMarket={initialMarket}
        overviewAccounts={overviewAccounts}
      />
    </FadeIn>
  );
}
