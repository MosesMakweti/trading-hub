import { requireUser } from "@/server/guards";
import { prisma } from "@/server/db";
import { utcDateToKey } from "@/lib/date";
import { listTradePreviewImages } from "@/server/services/media.service";
import { FadeIn } from "@/components/shared/motion";
import { TradeGallery } from "@/components/journal/trade-gallery";

export default async function TradeGalleryPage() {
  const user = await requireUser();
  const trades = await prisma.trade.findMany({
    where: { userId: user.id },
    orderBy: [{ tradeDate: "desc" }, { executionMinutes: "desc" }],
    select: {
      id: true, tradeDate: true, tradeNumber: true, assetSymbol: true, direction: true,
      status: true, strategyNameSnapshot: true, actualRR: true, selectedSession: true, adherencePercent: true,
      psychology: { select: { grade: true } },
      allocations: {
        where: { tradingAccount: { kind: "PERFORMANCE" } },
        select: { closingPnlNet: true },
      },
    },
  });

  // One batched query for the gallery's per-trade preview thumbnails.
  const previews = await listTradePreviewImages(
    user.id,
    trades.map((t) => t.id),
  );
  const dtos = trades.map((t) => ({
    id: t.id,
    dateKey: utcDateToKey(t.tradeDate),
    tradeNumber: t.tradeNumber ?? 0,
    assetSymbol: t.assetSymbol,
    direction: t.direction,
    sessionName: t.selectedSession,
    strategyName: t.strategyNameSnapshot,
    status: t.status,
    actualRR: t.actualRR?.toNumber() ?? null,
    adherencePercent: t.adherencePercent,
    psychology: t.psychology,
    performancePnlNet: t.allocations[0]?.closingPnlNet?.toNumber() ?? null,
    previewImageUrl: previews.get(t.id) ?? null,
  }));

  return (
    <FadeIn className="mx-auto max-w-6xl">
      <TradeGallery trades={dtos} />
    </FadeIn>
  );
}
