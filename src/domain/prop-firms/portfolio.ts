import { Decimal } from "decimal.js";
import type { PropFirmAccountDTO as Account, UserPropFirmDTO } from "@/types/prop-firms";
import type { RuleEvaluationResult } from "./rule-health";
import { accountTotalCosts } from "./metrics";

export const stages = ["Evaluation", "Verification", "Funded", "Completed", "Failed", "Suspended", "Archived", "Unclassified"] as const;
export type Stage = (typeof stages)[number];

export function lifecycle(status: string, phase?: string): Stage {
  if (status === "FAILED" || status === "BREACHED") return "Failed";
  if (status === "PASSED") return "Completed";
  if(status==="SUSPENDED")return "Suspended";
  if (status === "ARCHIVED") return "Archived";
  if (status === "FUNDED" || phase === "MASTER_FUNDED" || phase === "PAYOUT_ELIGIBLE") return "Funded";
  if (["PHASE_2","VERIFICATION","PHASE_3"].includes(phase ?? "")) return "Verification";
  return phase === "PHASE_1" ? "Evaluation" : "Unclassified";
}

export function activeStage(account: Account) {
  return account.stages.filter(s => s.status === "ACTIVE").sort((a,b) => b.order - a.order)[0];
}

export function portfolioRows(firms: UserPropFirmDTO[]) {
  const seen = new Set<string>();
  return firms.flatMap(firm => firm.accounts.flatMap(account => {
    if (seen.has(account.id) || account.userPropFirmId !== firm.id) return [];
    seen.add(account.id);
    return [{firm,account,href:"/prop-firms/"+firm.id+"/accounts/"+account.id}];
  }));
}

export function riskSummary(rules: {id:string;ruleKey:string}[], results:RuleEvaluationResult[]) {
  const keys = new Map(rules.map(r=>[r.id,r.ruleKey]));
  const rooms: number[] = [];
  let target: number|null = null;
  const states = new Set<string>();
  for(const r of results) {
    const key = keys.get(r.ruleId);
    if (!key) continue;
    if (key === "PROFIT_TARGET") target = r.percentConsumed;
    if (!["STATIC_DRAWDOWN","EOD_TRAILING_DRAWDOWN","INTRADAY_TRAILING_DRAWDOWN","MAX_TOTAL_LOSS","MAX_DAILY_LOSS"].includes(key)) continue;
    states.add(r.state);
    if (r.currentValue == null || r.limitValue == null || key === "MAX_DAILY_LOSS") continue;
    const delta = key === "MAX_TOTAL_LOSS" ? r.limitValue.minus(r.currentValue) : r.currentValue.minus(r.limitValue);
    rooms.push(Math.max(0,delta.toNumber()));
  }
  const risk = ["BREACHED","CRITICAL","APPROACHING","NOT_ENOUGH_DATA","MANUAL_TRACKING","SAFE"].find(s=>states.has(s));
  return {target, room: rooms.length ? Math.min(...rooms) : null, risk: risk ?? "UNAVAILABLE"};
}

export type PortfolioNode = {
  source?:string;firmHref?:string;activity?:number;daily?:string;level?:ReturnType<typeof import("./objective").objective>;foreign?:{currency:string;amount:number;category:string}[];
  id:string; firmId:string; name:string; company:string; logo:string|null; accent:string|null;
  model:string; market:string; stage:Stage; phase:string; status:string; currency:string; href:string;
  size:number; balance:number|null; pnl:number|null; paid:number; costs:number|null; evaluation:number|null;
} & ReturnType<typeof riskSummary>;

export function nodeFor(row:ReturnType<typeof portfolioRows>[number], pnl:number|null, health:RuleEvaluationResult[]):PortfolioNode {
  const {firm,account:a,href}=row;
  const phase=activeStage(a);
  const feesKnown=a.purchasePrice!=null;
  const evaluation=["ONE_PHASE","TWO_PHASE","THREE_PHASE"].includes(a.modelType);
  const paid=a.payouts.filter(p=>p.status==="PAID").reduce((n,p)=>n.plus(p.traderReceived),new Decimal(0));
  return {
    id:a.id, firmId:firm.directoryEntryId ?? firm.id, company:firm.companyName, logo:firm.logoUrl, accent:firm.accentColor,
    name:a.displayName, href, model:a.modelName || a.modelType.replaceAll("_"," "), market:a.marketCategory,
    phase:phase?.name ?? (a.status==="PASSED"&&a.stages.some(s=>s.status==="PASSED")?"Passed · check activation":a.status), stage:lifecycle(a.status,phase?.type), status:a.status,
    currency:a.accountCurrency, size:a.accountSize, balance:a.currentBalance, pnl, paid:paid.toNumber(),
    costs:feesKnown ? accountTotalCosts(a) : null,
    evaluation:evaluation ? (feesKnown ? Math.max(0,a.purchasePrice!-(a.discount??0)) : null) : a.modelType==="CUSTOM" ? null : 0,
    ...riskSummary(phase?.rules??[],health)
  };
}

// Never mix account currencies or sum firm totals back into the underlying accounts.
export function totals(nodes:PortfolioNode[]) {
  const extra=new Map<string,{cost:Decimal;fee:Decimal}>();
  const groups=new Map<string,PortfolioNode[]>();
  for(const n of new Map(nodes.map(n=>[n.id,n])).values()){
    if(!groups.has(n.currency)) groups.set(n.currency,[]);
    groups.get(n.currency)!.push(n);
    for(const e of n.foreign??[]){
      const old=extra.get(e.currency)??{cost:new Decimal(0),fee:new Decimal(0)}
      extra.set(e.currency,{cost:old.cost.plus(e.amount),fee:old.fee.plus(e.category==="Evaluation"?e.amount:0)})
      if(!groups.has(e.currency))groups.set(e.currency,[])
    }
  }
  return Array.from(groups,([currency,rows])=>{
    function sum(field:"balance"|"paid"|"pnl"|"evaluation"|"costs"){
      let total=(field==="costs"?extra.get(currency)?.cost:field==="evaluation"?extra.get(currency)?.fee:null)??new Decimal(0);
      for(const row of rows){
        const value=row[field];
        if(value==null)return null;
        total=total.plus(value);
      }
      return total.toDecimalPlaces(2).toNumber();
    }
    const paid=sum("paid")!, costs=sum("costs");
    return {currency,balance:rows.length?sum("balance"):null,pnl:rows.length?sum("pnl"):null,paid,evaluation:sum("evaluation"),
      net:costs==null?null:new Decimal(paid).minus(costs).toDecimalPlaces(2).toNumber()};
  });
}
