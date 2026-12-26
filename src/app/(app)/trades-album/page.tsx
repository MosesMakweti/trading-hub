import { requireUser } from "@/server/guards";
import { listAllTrades } from "@/server/services/trades.service";
import { toTradeWorkspaceDTO } from "@/server/services/trade-workspace.mapper";
import { listTradeMediaForTrades } from "@/server/services/media.service";
import { listExecutionsForTrades } from "@/server/services/trade-executions.service";
import { isFundedStageType } from "@/domain/prop-firms/metrics";
import { prisma } from "@/server/db";
import { utcDateToKey } from "@/lib/date";
import { isUploadsEnabled } from "@/server/services/media.service";
import type { SetupValidationSnapshot } from "@/domain/trades/setup-validation";
import { TradesAlbum } from "@/components/trades-album/trades-album";
import type { AlbumTradeDTO } from "@/types/trades-album";

function phaseLabel(category: string | null): string {
  if (category === "BEFORE") return "Entry";
  if (category === "AFTER") return "Exit";
  return "Screenshot";
}

export default async function TradesAlbumPage() {
  const user = await requireUser();
  const trades = await listAllTrades(user.id);

  // One batched query for every trade's full image set (not just a preview).
  const [mediaByTrade, executions, archived, plans] = await Promise.all([
    listTradeMediaForTrades(
      user.id,
      trades.map((t) => t.id),
    ),
    listExecutionsForTrades(
      user.id,
      trades.map((t) => t.id),
    ),
    prisma.tradingDay.findMany({
      where: { userId: user.id, status: "ARCHIVED" },
      select: { date: true },
    }),
    prisma.tradePlanScreenshot.findMany({
      where: { userId: user.id, tradeId: { in: trades.map((t) => t.id) } },
      select: {
        tradeId: true,
        mediaAsset: { select: { url: true } },
        previewMediaAsset: { select: { url: true, userId: true } },
      },
    }),
  ]);
  const locked = new Set(archived.map((day) => utcDateToKey(day.date)));
  const byTrade = new Map(plans.map((plan) => [plan.tradeId, plan]));
  const executionsByTradeId = new Map<string, typeof executions>();
  for (const execution of executions) {
    const bucket = executionsByTradeId.get(execution.tradeId);
    if (bucket) bucket.push(execution);
    else executionsByTradeId.set(execution.tradeId, [execution]);
  }

  const dtos: AlbumTradeDTO[] = trades.map((t) => {
    const tradeExecutions = executionsByTradeId.get(t.id) ?? [];
    const fundedFlags = tradeExecutions.map((e) =>
      isFundedStageType(e.accountStage.type),
    );
    const plan = byTrade.get(t.id);
    return {
      ...toTradeWorkspaceDTO(t),
      archived: locked.has(utcDateToKey(t.tradeDate)),
      setupTypeName:
        (t.setupValidationSnapshot as unknown as SetupValidationSnapshot | null)
          ?.setupType?.name ?? null,
      images: (mediaByTrade.get(t.id) ?? []).map((image) => ({
        ...image,
        previewUrl:
          plan?.mediaAsset.url === image.url &&
          plan.previewMediaAsset?.userId === user.id
            ? plan.previewMediaAsset.url
            : null,
        phaseLabel: phaseLabel(image.category),
      })),
      propFirmAccountIds: [
        ...new Set(tradeExecutions.map((e) => e.propFirmAccountId)),
      ],
      propFirmIds: [
        ...new Set(
          tradeExecutions.map((e) => e.propFirmAccount.userPropFirmId),
        ),
      ],
      marketCategories: [
        ...new Set(
          tradeExecutions.map((e) => e.propFirmAccount.marketCategory),
        ),
      ],
      fundedOrChallenge:
        fundedFlags.length === 0
          ? null
          : fundedFlags.some(Boolean)
            ? "FUNDED"
            : "CHALLENGE",
    };
  });

  const accountOptions = [
    ...new Map(
      executions.map((e) => [
        e.propFirmAccountId,
        e.propFirmAccount.displayName,
      ]),
    ).entries(),
  ].map(([id, label]) => ({ id, label }));
  const firmOptions = [
    ...new Map(
      executions.map((e) => [
        e.propFirmAccount.userPropFirmId,
        e.propFirmAccount.userPropFirm.directoryEntry?.companyName ??
          e.propFirmAccount.userPropFirm.customCompanyName ??
          "Unnamed firm",
      ]),
    ).entries(),
  ].map(([id, label]) => ({ id, label }));

  return (
    <TradesAlbum
      uploadsEnabled={isUploadsEnabled()}
      trades={dtos}
      propFirmAccountOptions={accountOptions}
      propFirmOptions={firmOptions}
    />
  );
}
