import {Timeline} from "./records"
import {Journey} from "./journey"
import { watch, monitoredLevel } from "@/server/services/prop-watch";
import { WatchPanel } from "./watch-panel";
import Link from "next/link";
import Decimal from "decimal.js";
import { prisma } from "@/server/db";
import { terms, sections } from "@/domain/prop-firms/catalogue";
import { objective } from "@/domain/prop-firms/objective";
import { activeStage } from "@/domain/prop-firms/portfolio";
import type {
  PropFirmAccountDTO,
  ExecutionDTO,
  LedgerEntryDTO,
} from "@/types/prop-firms";
import { Scale } from "./accounts";
import { Edit, Amount, Balance } from "./manage";

export async function accountSections(
  userId: string,
  a: PropFirmAccountDTO,
  executions: ExecutionDTO[],
  ledger: LedgerEntryDTO[],
  tab?: string,
) {
  const id = a.id,
    c = a.accountCurrency,
    stage = activeStage(a);
  const [row, trades] = await Promise.all([
    prisma.propFirmAccount.findFirstOrThrow({
      where: { userId, id },
      include: {
        specification: true,userPropFirm:{include:{directoryEntry:true}},
        expenses: { orderBy: { date: "desc" } },
        events: { orderBy: { occurredAt: "desc" } },
      },
    }),
    prisma.trade.findMany({
      where: {
        userId,
        propFirmExecutions: {
          none: { propFirmAccountId: id, deletedAt: null },
        },
      },
      select: { id: true, assetSymbol: true, tradeDate: true, direction: true },
      orderBy: { tradeDate: "desc" },
    }),
  ]);
  const revision = row.specification,
    s = terms.safeParse(revision?.snapshot).data;
  const isFunded=stage?.type==="MASTER_FUNDED"||stage?.type==="PAYOUT_ELIGIBLE"
  const start = stage?.startingBalance ?? a.startingBalance;
  const level = objective(isFunded?undefined:s, (stage?.order ?? 0) - 1, start, a.currentBalance);
  const report = await watch(userId, id);
  const panel = {
    r: report,
    id,
    c,
    one: !!s?.name.startsWith("FTMO Challenge:") && s.kind === "One-step",
  };
  monitoredLevel(level, report);
  const money = (n: number | null | undefined, code = c) =>
    n == null
      ? "—"
      : n.toLocaleString("en-US", { style: "currency", currency: code });
  const today = new Date().toISOString().slice(0, 10);
  const alerts=await prisma.propWatchEvent.findMany({where:{accountId:id,kind:"evaluation"},orderBy:{createdAt:"desc"},take:200})
  const history = [
    ...alerts.flatMap(x=>{const event=x.payload as {alert?:string;stage?:string};return event.alert?[{at:x.createdAt,label:"Monitor · "+(a.stages.find(y=>y.id===event.stage)?.name??"")+" · "+event.alert}]:[]}),
    ...row.events.map((e) => ({
      at: e.occurredAt,
      label:
        "Trader · "+(a.stages.find(x=>x.id===e.stageId)?.name??"Account")+" · "+e.label +
        (e.previous != null
          ? " · " +
            money(+e.previous) +
            " → " +
            money(+e.next!) +
            " (Δ " +
            money(+e.difference!) +
            ")"
          : ""),
    })),
    ...a.milestones.map((m) => ({
      at: new Date(m.achievedAt),
      label: m.title ?? m.type,
    })),
    ...ledger
      .filter(
        (l) =>
          l.eventType !== "MANUAL_ADJUSTMENT" ||
          !row.events.some((e) => +e.occurredAt === Date.parse(l.occurredAt)),
      )
      .map((l) => ({
        at: new Date(l.occurredAt),
        label: "Ledger · "+l.eventType.replaceAll("_", " ") + " · " + money(l.amount),
      })),
  ].sort((x, y) => +y.at - +x.at);
  const header = (
    <div className="pa-row">
      <span>
        {a.modelName} · {stage?.name ?? a.status} ·{" "}
        {row.acquisition === "PURCHASED"
          ? "Purchase reported by trader"
          : row.acquisition}
      </span>
      {a.status !== "ARCHIVED" && (
        <>
          <Edit
            id={id}
            op="rename"
            label="Rename"
            help="Update both account displays."
          >
            <label>
              Name
              <input name="name" defaultValue={a.displayName} required />
            </label>
          </Edit>
          {stage&&<Balance
            id={id}
            currency={c}
            value={a.currentBalance}
            initial={tab === "balance"}
          />}
        </>
      )}
    </div>
  );
  const overview = (
    <div className="pa">
      {s&&report&&<Journey a={a} s={s} r={report} review={row.events.some(x=>x.stageId===stage?.id&&x.kind==="review")} eligible={row.events.some(x=>x.stageId===stage?.id&&x.kind==="eligible")} firm={row.userPropFirm.directoryEntry?.companyName??row.userPropFirm.customCompanyName??a.displayName} logo={row.userPropFirm.directoryEntry?.logoUrl}/>}
      <WatchPanel {...panel} view="overview" />
      <article className="pa-panel">
        <div className="pa-row">
          <span>
            <small>Closed journal P&L</small>
            <strong>
              {money(
                executions
                  .filter((e) => e.status === "CLOSED")
                  .reduce((sum, e) => sum + (e.netPnl ?? 0), 0),
              )}
            </strong>
          </span>
          <span>
            <small>Account balance</small>
            <b>{money(a.currentBalance)}</b>
          </span>
          <span>
            <small>Last recorded equity · not live</small>
            {money(a.currentEquity)}
          </span>
          <span>
            <small>Stage objective</small>
            {money(level.amount)}
          </span>
          <span>
            <small>Remaining</small>
            {money(level.remaining)}
          </span>
        </div>
        <Scale currency={c} balance={a.currentBalance} {...level} />
        <div className="pa-row">
          <span>
            Progress{" "}
            {level.percent == null ? "—" : level.percent.toFixed(1) + "%"}
          </span>
          <span>Balance room {money(level.room)}</span>
          <span>Maximum loss {isFunded?"See funded terms":s?.maximum ?? "—"}</span>
          <span>Daily limit {isFunded?"See funded terms":s?.daily ?? "—"}</span>
        </div>
        <small>
          Balance reference only. Verify floating losses directly with your
          firm.
        </small>
        <Timeline items={history.map(x=>({time:x.at.toISOString().slice(0,19).replace("T"," ")+" UTC",label:x.label}))}/>
      </article>
    </div>
  );
  const savedRules =
    s && revision ? (
      <div className="pa">
        <article className="pa-panel">
          <strong>
            {s.name} · revision {revision.revision}
          </strong>
          {s.phases.map((p) => (
            <div key={p.name}>
              {p.name} · Target {p.target ?? "—"}
            </div>
          ))}
          <p>{s.note}</p>
          {Object.entries(sections).map(([title, keys]) => (
            <details key={title}>
              <summary>{title}</summary>
              {Object.entries(keys).map(([k, label]) => (
                <div className="pa-row" key={k}>
                  {label}
                  <strong>{String(s[k as keyof typeof s] ?? "—")}</strong>
                </div>
              ))}
            </details>
          ))}
          {s.rules?.map((r, i) => (
            <details key={i}>
              <summary>
                {r.phase} · {r.label}
              </summary>
              {[
                r.value ?? r.status,
                r.method,
                r.basis,
                r.reset,
                r.dynamic == null ? null : r.dynamic ? "Dynamic" : "Static",
                r.openPositions == null
                  ? null
                  : r.openPositions
                    ? "Includes open positions"
                    : "Closed only",
                r.effective,
              ]
                .filter(Boolean)
                .join(" · ")}{" "}
              <a href={r.source}>Verified {r.verified} ↗</a>
            </details>
          ))}
          <small>
            Checked {revision.verifiedAt?.toISOString().slice(0, 10)} ·{" "}
            {s.sources.map((url, i) => (
              <a key={url} href={url} target="_blank" rel="noreferrer">
                Source {i + 1} ↗{" "}
              </a>
            ))}
          </small>
        </article>
      </div>
    ) : (
      <p>Manual account · No catalogue snapshot.</p>
    );
  const consistency = <WatchPanel {...panel} view="days" />;
  const audit = await prisma.propWatchEvent.findMany({
    where: { accountId: id, kind: "evaluation" },
    take: 30,
    orderBy: { createdAt: "desc" },
  });
  const rules = (
    <>
      <WatchPanel {...panel} view="rules" />
      <details className="pa-panel">
        <summary>Calculation history · last {audit.length} checks</summary>
        {audit.map((e) => (
          <details key={e.id}>
            <summary>
              {e.createdAt.toISOString().slice(0, 19)} UTC · revision{" "}
              {e.revision}
            </summary>
            <pre className="whitespace-pre-wrap break-all text-xs">
              {JSON.stringify(e.payload, null, 2)}
            </pre>
          </details>
        ))}
      </details>
      {savedRules}
    </>
  );
  function cost(e?: (typeof row.expenses)[number]) {
    return (
      <Edit
        id={id}
        label={e ? "Edit" : "Add expense"}
        op="cost"
        help="Expenses never reduce the trading balance."
      >
        {e && <input type="hidden" name="id" value={e.id} />}
        <label>
          Category
          <select name="category" defaultValue={e?.category}>
            {[
              "Evaluation",
              "Reset",
              "Activation",
              "Add-on",
              "Platform",
              "Other",
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <Amount
          label="Amount"
          name="amount"
          value={e?.amount.toNumber()}
          min={0}
        />
        <label>
          Currency
          <input
            name="currency"
            required
            maxLength={3}
            defaultValue={e?.currency ?? c}
          />
        </label>
        <label>
          Date
          <input
            type="date"
            required
            name="date"
            defaultValue={e?.date.toISOString().slice(0, 10) ?? today}
          />
        </label>
        <label>
          Notes
          <textarea name="notes" defaultValue={e?.notes ?? ""} />
        </label>
      </Edit>
    );
  }
  const costs = (
    <div className="pa-panel">
      <div className="pa-row">
        <strong>Recorded expenses</strong>
        {cost()}
      </div>
      {[...new Set([c, ...row.expenses.map((e) => e.currency)])].map((code) => {
        const rows = row.expenses.filter((e) => e.currency === code);
        const sum = (category: string) =>
          rows
            .filter((e) => e.category === category)
            .reduce((x, e) => x.plus(e.amount.toString()), new Decimal(0))
            .toNumber();
        const fees =
          code === c
            ? [
                Math.max(0, (a.purchasePrice ?? 0) - (a.discount ?? 0)),
                a.resetFees ?? 0,
                (a.activationFees ?? 0) + (a.otherCosts ?? 0),
              ]
            : [
                sum("Evaluation"),
                sum("Reset"),
                sum("Activation") +
                  sum("Platform") +
                  sum("Other") +
                  sum("Add-on"),
              ];
        return (
          <div key={code}>
            {code} · Total{" "}
            {money(
              fees.reduce((x, y) => x + y, 0),
              code,
            )}{" "}
            · Evaluations {money(fees[0], code)} · Reset {money(fees[1], code)}{" "}
            · Other {money(fees[2], code)}
          </div>
        );
      })}
      {row.expenses.map((e) => (
        <div className="pa-row" key={e.id}>
          <span>
            {e.date.toISOString().slice(0, 10)} · {e.category} ·{" "}
            {money(+e.amount, e.currency)}
            <small>{e.notes}</small>
          </span>
          {cost(e)}
          <Edit
            id={id}
            op="delete"
            label="Delete"
            confirm="Delete expense"
            help={
              "Remove " +
              e.category +
              " · " +
              money(+e.amount, e.currency) +
              "?"
            }
          >
            <input type="hidden" name="id" value={e.id} />
          </Edit>
        </div>
      ))}
    </div>
  );
  const trading = (
    <div className="pa-panel">
      <WatchPanel {...panel} view="trades" />
      <div className="pa-row">
        <Link href={"/journal/" + today + "/trades/new"}>
          ＋ New journal trade ↗
        </Link>
        {trades.length ? (
          <Edit
            id={id}
            op="assign"
            label="Assign journal trade"
            help={
              "Enter this account’s allocation in " +
              c +
              ". Leave gross P&L blank for an unsettled allocation. Avoid assigning results already included in an import or balance."
            }
          >
            <label>
              Journal record
              <select name="tradeId">
                {trades.map((t) => (
                  <option value={t.id} key={t.id}>
                    {t.tradeDate.toISOString().slice(0, 10)} · {t.assetSymbol} ·{" "}
                    {t.direction} · {t.id.slice(-6)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Opened · local time
              <input type="datetime-local" name="openedAt" />
            </label>
            <label>
              Closed · local time
              <input type="datetime-local" name="closedAt" />
            </label>
            <small>
              If omitted, recorded execution or journal close times are used
              where available, otherwise the assignment time.
            </small>
            <Amount name="risk" label="Risk amount" min={0.01} />
            <Amount name="pnl" label="Settled gross P&L · optional" optional />
            <label>
              Execution notes
              <textarea name="notes" />
            </label>
          </Edit>
        ) : (
          <small>No unassigned journal records</small>
        )}
      </div>
      {executions.map((e) => (
        <details key={e.id}>
          <summary>
            {e.tradeDate} · {e.assetSymbol} · {e.direction} · {money(e.netPnl)}
          </summary>
          {e.executionNotes}
          <Edit
            id={id}
            label="Remove assignment"
            op="remove"
            confirm="Unassign"
            help="Reverse this execution’s ledger impact and keep the journal trade."
          >
            <input type="hidden" name="tradeId" value={e.tradeId} />
          </Edit>
        </details>
      ))}
    </div>
  );
  return { header, overview, rules, consistency, costs, trading };
}
