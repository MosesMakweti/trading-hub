import { expect, it } from "vitest";
import { albumSlides, archiveOptions, archiveTrades } from "./album-archive";
import type { AlbumTradeDTO } from "@/types/trades-album";
const source = [
  {
    id: "a",
    images: [
      { id: "1", phaseLabel: "Entry" },
      { id: "2", phaseLabel: "Exit" },
    ],
    setupTypeName: "Reversal",
    accounts: [{ name: "Main" }],
    confluenceLabels: [{ name: "Sweep" }],
    executionLabels: [],
  },
  { id: "b", images: [] },
] as unknown as AlbumTradeDTO[];
it("keeps each screenshot in trade order with a slide for missing evidence", () => {
  expect(
    albumSlides(source).map((s) => [s.tradeIndex, s.image?.id, s.imageCount]),
  ).toEqual([
    [0, "1", 2],
    [0, "2", 2],
    [1, undefined, 0],
  ]);
});
it("filters within a trade without altering its attached images", () => {
  const result = archiveTrades(source, {
    phase: "Exit",
    setup: "Reversal",
    tag: "Sweep",
    allocation: "Main",
  });
  expect(result[0].images.map((i) => i.id)).toEqual(["2"]);
  expect(source[0].images).toHaveLength(2);
  expect(
    archiveTrades(source, { ...archiveOptions, phase: "Missing" }),
  ).toEqual([source[1]]);
});
