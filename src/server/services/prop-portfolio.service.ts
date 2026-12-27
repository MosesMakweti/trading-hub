import type { UserPropFirmDTO } from "@/types/prop-firms";
import { activeStage, nodeFor, portfolioRows } from "@/domain/prop-firms/portfolio";
import { getAccountTrackRecord, getStageRuleHealth } from "./prop-firms-health.service";

// Server-only read model. Reuse the account workspace's import-aware track record
// and active-stage evaluation. Limit concurrency for portfolios with many accounts.
export async function loadPortfolio(userId:string, firms:UserPropFirmDTO[]) {
  const rows=portfolioRows(firms);
  const nodes:ReturnType<typeof nodeFor>[]=[];
  for(let i=0;i<rows.length;i+=4){
    nodes.push(...await Promise.all(rows.slice(i,i+4).map(async row=>{
      const stage=activeStage(row.account);
      const [track,health]=await Promise.all([
        getAccountTrackRecord(userId,row.account.id),
        stage ? getStageRuleHealth(userId,stage.id) : Promise.resolve([])
      ]);
      return nodeFor(row,track.totalTrades && !(track.wins+track.losses+track.breakeven) ? null : track.netPnl.toNumber(),health);
    })));
  }
  return nodes;
}
