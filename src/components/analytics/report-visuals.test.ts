import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { ReportVisuals } from "./report-visuals";

const empty = {
  winner: null,
  loser: null,
  factor: null,
  rate: null,
  counts: [0, 0, 0] as [number, number, number],
  profit: 0,
  loss: 0,
  gains: 0,
  losses: 0,
};

it("keeps missing results distinct from zero", () => {
  const html = renderToStaticMarkup(createElement(ReportVisuals, empty));
  expect(html).not.toMatch(/NaN|Infinity|\$0\.00|0\.0%/);
  expect(html).toContain("PF —");
});

it("shows the average and extends the gauge for large wins without inventing losses", () => {
  const html = renderToStaticMarkup(
    createElement(ReportVisuals, {
      ...empty,
      winner: 4.5,
      rate: 100,
      counts: [2, 0, 0],
      profit: 250,
      gains: 2,
    }),
  );
  expect(html).toContain("$125.00");
  expect(html).toContain("100.0%");
  expect(html).not.toMatch(/NaN|Infinity|\$0\.00/);
});
