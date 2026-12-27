import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { TradePerformance } from "./performance-band";

const trade = (net: number | null, actualRR: number | null) => ({
  dateKey: "2026-01-01",
  assetSymbol: "GBPUSD",
  net,
  actualRR,
});

it("keeps the settled-dollar and measured-R samples separate", () => {
  const html = renderToStaticMarkup(
    createElement(TradePerformance, {
      rows: [trade(100, 2), trade(-30, -1), trade(0, 0), trade(20, null), trade(null, null)],
    }),
  );
  expect(html).toContain("+$90.00");
  expect(html).toContain("4 settled trades");
  expect(html).toContain("33.3%");
  expect(html).toContain("+2.00R");
  expect(html).toContain("-1.00R");
  expect(html).toContain("1 BE");
});

it("leaves an entirely pending sample empty and preserves actual zero results", () => {
  expect(renderToStaticMarkup(createElement(TradePerformance, { rows: [trade(null, null)] }))).toBe("");
  const html = renderToStaticMarkup(createElement(TradePerformance, { rows: [trade(0, 0)] }));
  expect(html).toContain("$0.00");
  expect(html).toContain("0.0%");
  expect(html).not.toMatch(/NaN|Infinity/);
});
