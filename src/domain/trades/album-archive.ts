import type { AlbumTradeDTO } from "@/types/trades-album";
export const archiveOptions = { phase: "", setup: "", tag: "", allocation: "" };
export type ArchiveOptions = typeof archiveOptions;
export function tradeTags(t: AlbumTradeDTO) {
  return [
    ...new Set(
      [...t.confluenceLabels, ...t.executionLabels].map((x) => x.name),
    ),
  ];
}
export function archiveTrades(
  trades: AlbumTradeDTO[],
  options: ArchiveOptions,
) {
  return trades.flatMap((t) => {
    if (options.setup && t.setupTypeName !== options.setup) return [];
    if (options.tag && !tradeTags(t).includes(options.tag)) return [];
    if (
      options.allocation &&
      !t.accounts.some((a) => a.name === options.allocation)
    )
      return [];
    if (!options.phase) return [t];
    if (options.phase === "Missing") return t.images.length ? [] : [t];
    const images = t.images.filter((i) => i.phaseLabel === options.phase);
    return images.length ? [{ ...t, images }] : [];
  });
}
export function albumSlides(trades: AlbumTradeDTO[]) {
  return trades.flatMap((trade, tradeIndex) =>
    (trade.images.length ? trade.images : [null]).map((image, imageIndex) => ({
      trade,
      tradeIndex,
      image,
      imageIndex,
      imageCount: trade.images.length,
    })),
  );
}
