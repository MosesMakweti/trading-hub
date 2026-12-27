import { getRailSummary } from "@/server/services/desk-brief.service";
import { auth } from "@/server/auth";
import { getTraderTodayKey } from "@/server/services/trader-time.service";
import { prisma } from "@/server/db";
import { dateKeyToUtcDate } from "@/lib/date";
import { tiptapToPlainText } from "@/lib/tiptap-text";

export type DeskBrief = Awaited<ReturnType<typeof getRailSummary>> & {
  date: string;
  risk: string | null;
  trades: number | null;
  reviewed: boolean;
  news: string;
  macro: string;
  sessions: string[];
  prepared: boolean;
  planned: boolean;
  archived: boolean;
};

export async function GET(request: Request) {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return new Response(null, { status: 401 });
  const date = await getTraderTodayKey(id);
  // Reading the rail must never create a trading day.
  const strategy = new URL(request.url).searchParams.get("strategy") || undefined;
  const [summary, day] = await Promise.all([
    getRailSummary(id, date, strategy),
    prisma.tradingDay.findFirst({
      where: { userId: id, date: dateKeyToUtcDate(date) },
      select: {
        riskBudgetPercent: true,
        maxTradesPerDay: true,
        newsAcknowledged: true,
        newsNotes: true,
        dailyFundamentalOutlook: true,
        activeSessions: true,
        prepCompletedAt: true,
        planCompletedAt: true,
        status: true,
      },
    }),
  ]);
  const text = (value: unknown) => (typeof value === "string" ? value : tiptapToPlainText(value, 2000));
  return Response.json(
    {
      ...summary,
      date,
      risk: day?.riskBudgetPercent?.toString() ?? null,
      trades: day?.maxTradesPerDay ?? null,
      reviewed: day?.newsAcknowledged ?? false,
      news: text(day?.newsNotes),
      macro: text(day?.dailyFundamentalOutlook),
      sessions: day?.activeSessions ?? [],
      prepared: !!day?.prepCompletedAt,
      planned: !!day?.planCompletedAt,
      archived: day?.status === "ARCHIVED",
    } satisfies DeskBrief,
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
