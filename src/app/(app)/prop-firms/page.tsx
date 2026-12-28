import {curator} from "@/server/services/prop-research"
import {Intelligence} from "@/components/prop-firms/intelligence"
import {Awards} from "@/components/prop-firms/records"
import {Accounts} from "@/components/prop-firms/accounts"
import { library, listing } from "@/server/services/prop-catalogue.service";
import { Directory } from "@/components/prop-firms/library/directory";
import { isFundedStageType } from "@/domain/prop-firms/metrics";
import { Decimal } from "decimal.js";
import "@/components/prop-firms/library/library.css";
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

  if (view === "library") {
    const [profiles, accounts] = await Promise.all([
      library(),
      import("@/server/db").then(({prisma})=>prisma.propFirmAccount.findMany({
        where:{userId:user.id,deletedAt:null,userPropFirm:{userId:user.id,deletedAt:null}},
        select:{accountCurrency:true,status:true,archivedAt:true,accountSize:true,modelType:true,
          purchasePrice:true,discount:true,userPropFirm:{select:{status:true}},
          stages:{where:{status:"ACTIVE"},select:{type:true}}},
      })),
    ]);
    const active = accounts.filter(a=>a.userPropFirm.status==="ACTIVE" && !a.archivedAt && ["ACTIVE","FUNDED"].includes(a.status));
    const funded = active.filter(a=>a.status==="FUNDED" || a.stages.some(s=>isFundedStageType(s.type)));
    const fees = accounts.filter(a=>["ONE_PHASE","TWO_PHASE","THREE_PHASE"].includes(a.modelType) && a.purchasePrice!=null);
    function amounts(rows:typeof accounts, fee=false) {
      const sums=new Map<string,Decimal>();
      for (const a of rows) {
        const value=fee ? Decimal.max(0,new Decimal(a.purchasePrice!.toString()).minus(a.discount?.toString()??0)) : new Decimal(a.accountSize.toString());
        sums.set(a.accountCurrency,(sums.get(a.accountCurrency)??new Decimal(0)).plus(value));
      }
      return Array.from(sums,([currency,total])=><strong key={currency}>{total.toNumber().toLocaleString("en-US")} {currency}</strong>);
    }
    return <FadeIn className="pf-lib mx-auto max-w-7xl">
      <header className="pf-head">
        <div><small>Capital / Programme library</small><h1>Prop Firms</h1>
          <p>Compare challenges, loss limits and payout terms before choosing a programme.</p>
        </div>
        <div className="pf-line"><Link href="/prop-firms?view=accounts">My accounts →</Link>
          <a className="pf-primary" href="#discover">Discover firms ↓</a></div>
      </header>
      <div className="pf-panel pf-summary">
        <div>Active accounts<strong>{active.length}</strong></div>
        <div>Funded account size{funded.length?amounts(funded):<strong>—</strong>}</div>
        <div>Evaluation spending{fees.length?amounts(fees,true):<strong>—</strong>}<span>Recorded fees after discounts</span></div>
      </div>
      <Directory firms={profiles.map(listing)}/>
    </FadeIn>;
  }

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
    {curator(user.id)&&<Link href="/prop-firms/research">Research</Link>}
    {(["accounts","certificates","map"] as const).map(key=>
      <Link key={key} prefetch={false} aria-current={selected===key?"page":undefined}
        href={"/prop-firms?view="+key+"&market="+initialMarket}>
        {key[0].toUpperCase()+key.slice(1)}
      </Link>)}
    <Link href="/prop-firms?view=library">Discover firms ↗</Link>
  </nav>;

  if(selected==="map"){
    return <div className="mx-auto max-w-7xl"><h1 className="text-2xl font-semibold">Portfolio map</h1>
      {tabs}<PortfolioMap owner={user.id} nodes={await loadPortfolio(user.id,firmDtos)}/></div>;
  }
  if(selected==="certificates"){
    const documents=portfolioRows(firmDtos).flatMap(({firm,account,href})=>
      [...account.milestones.map(m=>({label:m.title||m.type.replaceAll("_"," "),phase:m.stageId,docs:m.documents})),
       ...account.payouts.map(p=>({label:"Payout · "+p.status,phase:p.stageId,docs:p.documents}))]
      .flatMap(({label,docs,phase})=>docs.map(doc=>({doc,label,phase,firm,account,href}))));
    return <div className="mx-auto max-w-7xl">
      <h1 className="text-2xl font-semibold">Certificates & evidence</h1>{tabs}
      <p className="mb-4 text-sm text-muted-foreground">Documents attached to milestones and payouts, including supporting evidence. Issuer unverified. Uploaded files are separate from Traditorium achievements.</p>
      {portfolioRows(firmDtos).map(({account,firm})=><Awards key={account.id} a={account} company={firm.companyName} logo={firm.logoUrl}/>)}
      {documents.length?<div className="pm-docs">{documents.map(({doc,label,phase,firm,account,href})=>
        <article key={doc.id}>
          <p>{firm.companyName} · {account.stages.find(s=>s.id===phase)?.name??"Account"} · {label}</p>
          <a download={doc.fileName} href={doc.url}>Download original</a><a href={doc.url} target="_blank" rel="noreferrer">{doc.caption||doc.fileName} ↗</a>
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
      <Intelligence firms={firmDtos}/><Accounts nodes={await loadPortfolio(user.id,firmDtos)}/>
      <details><summary className="cursor-pointer py-4">Firm management, custom accounts and performance</summary><PropFirmsView
        directory={directoryDtos}
        firms={firmDtos}
        initialMarket={initialMarket}
        overviewAccounts={overviewAccounts}
      /></details>
    </FadeIn>
  );
}
