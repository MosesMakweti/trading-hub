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
      alerts: boolean;
    }[]
  >`
 SELECT a.id,a."userPropFirmId" AS firm,a."displayName" AS name,w.revision,w.evaluated,w.day,w.alerts,
 w.report->>'zone' AS zone,w.report->>'reset' AS reset,w.report->>'alert' AS alert
 FROM "PropFirmAccount" a JOIN "PropWatch" w ON a.id=w."accountId" JOIN "UserPropFirm" f ON f.id=a."userPropFirmId"
 WHERE a."userId"=${uid} AND f."userId"=${uid} AND a."deletedAt" IS NULL AND f."deletedAt" IS NULL AND a.status IN ('ACTIVE','FUNDED') ORDER BY a.id`;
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
    keys.push([r.id, r.revision, day]);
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
