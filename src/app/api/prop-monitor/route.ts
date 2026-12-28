import { auth } from "@/server/auth";
import { prisma } from "@/server/db";
import { watch } from "@/server/services/prop-watch";
import { tradingDayKeyFor } from "@/domain/prop-firms/session-boundary";

export async function GET() {
  const uid = (await auth())?.user?.id;
  if (!uid) return new Response(null, { status: 401 });
  const rows = await prisma.$queryRaw<
    {
      id: string;
      firm: string;
      name: string;
      revision: number;
      evaluated: number;
      day: string | null;
      zone: string | null;
      reset: string | null;
      alert: string | null;
      alerts: boolean;notice:string|null;event:string|null;
    }[]
  >`
 SELECT a.id,a."userPropFirmId" AS firm,a."displayName" AS name,w.revision,w.evaluated,w.day,w.alerts,
 last.id AS event, CASE WHEN a.status IN ('ARCHIVED','FAILED','BREACHED','SUSPENDED') THEN NULL WHEN last.kind IN ('review','pass') OR last."occurredAt">now()-interval '24 hours' THEN last.label WHEN a.status IN ('ACTIVE','FUNDED') AND now()-coalesce(activity.at,a."createdAt")>interval '14 days' THEN 'No ledger activity for 14 days · review account' END AS notice,
 w.report->>'zone' AS zone,w.report->>'reset' AS reset,w.report->>'alert' AS alert
 FROM "PropFirmAccount" a JOIN "PropWatch" w ON a.id=w."accountId" JOIN "UserPropFirm" f ON f.id=a."userPropFirmId"
 LEFT JOIN LATERAL (SELECT id,kind,"occurredAt",label FROM "PropActivity" WHERE "accountId"=a.id AND kind IS NOT NULL ORDER BY "occurredAt" DESC LIMIT 1) last ON true
 LEFT JOIN LATERAL (SELECT max("occurredAt") AS at FROM "AccountLedgerEntry" WHERE "accountId"=a.id) activity ON true
 WHERE a."userId"=${uid} AND f."userId"=${uid} AND a."deletedAt" IS NULL AND f."deletedAt" IS NULL AND a.status IN ('ACTIVE','FUNDED','PASSED') ORDER BY a.id`;
  const now = new Date();
  const alerts = [],
    keys = [];
  for (const r of rows) {
    let day = r.day,
      message = r.alert;
    if (
      r.evaluated !== r.revision ||
      day !== tradingDayKeyFor(now, r.zone, Number(r.reset) / 60)
    ) {
      const report = await watch(uid, r.id, now);
      message = report?.alert ?? null;
      day = report?.today ?? null;
    }
    keys.push([r.id, r.revision, day,r.event])
    if(r.notice&&!message?.match(/breach|limit|Critical|Reconciliation/i))message=r.notice;
    if (message && r.alerts)
      alerts.push({
        href: "/prop-firms/" + r.firm + "/accounts/" + r.id,
        text: r.name + " · " + message,
      });
  }
  return Response.json(
    { token: JSON.stringify(keys), alerts },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
