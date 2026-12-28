import { watch, monitoredLevel } from "./prop-watch";
import type { UserPropFirmDTO } from "@/types/prop-firms";
import {
  activeStage,
  nodeFor,
  portfolioRows,
} from "@/domain/prop-firms/portfolio";
import {
  getAccountTrackRecord,
  getStageRuleHealth,
} from "./prop-firms-health.service";

// Server-only read model. Reuse the account workspace's import-aware track record
// and active-stage evaluation. Limit concurrency for portfolios with many accounts.
import { prisma } from "@/server/db";
import { terms } from "@/domain/prop-firms/catalogue";
import { objective } from "@/domain/prop-firms/objective";
export async function loadPortfolio(userId: string, firms: UserPropFirmDTO[]) {
  const rows = portfolioRows(firms);
  const records = await prisma.propFirmAccount.findMany({
    where: { userId, id: { in: rows.map((r) => r.account.id) } },
    select: {
      id: true,
      acquisition: true,
      specification: { select: { snapshot: true } },
      expenses: true,
    },
  });
  const byId = new Map(records.map((r) => [r.id, r]));
  const nodes: ReturnType<typeof nodeFor>[] = [];
  for (let i = 0; i < rows.length; i += 4) {
    nodes.push(
      ...(await Promise.all(
        rows.slice(i, i + 4).map(async (row) => {
          const stage = activeStage(row.account);
          const [report, track, health] = await Promise.all([
            watch(userId, row.account.id),
            getAccountTrackRecord(userId, row.account.id),
            stage ? getStageRuleHealth(userId, stage.id) : Promise.resolve([]),
          ]);
          const node = nodeFor(
            row,
            track.totalTrades && !(track.wins + track.losses + track.breakeven)
              ? null
              : track.netPnl.toNumber(),
            health,
          );
          const r = byId.get(node.id);
          const spec = terms.safeParse(r?.specification?.snapshot).data;
          const level = objective(
            node.stage==="Funded"?undefined:spec,
            (stage?.order ?? 0) - 1,
            stage?.startingBalance ?? row.account.startingBalance,
            node.balance,
          );
          const dd = monitoredLevel(level, report);
          return {
            ...node,
            risk: report?.checks.length ? report.status : node.risk,
            source: row.account.status==="FUNDED"&&r?.acquisition==="VIRTUAL"?"Funding reported · virtual origin":r?.acquisition,
            firmHref: "/prop-firms/" + row.firm.id,
            activity: track.totalTrades,
            daily: node.stage==="Funded"?undefined:spec?.daily,
            level,
            target:
              report?.progress != null
                ? Number(report.progress)
                : (node.target ?? level.percent),
            room: dd ? level.room : (node.room ?? level.room),
            foreign: r?.expenses
              .filter((e) => e.currency !== node.currency)
              .map((e) => ({
                currency: e.currency,
                amount: e.amount.toNumber(),
                category: e.category,
              })),
          };
        }),
      )),
    );
  }
  return nodes;
}
