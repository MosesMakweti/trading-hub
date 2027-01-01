import { expect, it, vi } from "vitest";
import { library } from "./prop-catalogue.service";

vi.mock("@/server/guards", () => ({ requireUser: async () => ({ id: "reader" }) }));

it("lists each reviewed programme with its sourced size options and fee currency", async () => {
  const firms = await library();
  const coverage = {
    fundingpips: [6, 28], "equity-edge": [7, 46], "alpha-capital-group": [8, 48],
    ftmo: [5, 21], brightfunded: [6, 27], "goat-funded-trader": [21, 90],
    "blueberry-funded": [12, 70],
  };
  for (const [slug, [models, count]] of Object.entries(coverage)) {
    const firm = firms.find(f => f.slug === slug)!;
    expect(firm.products.length, slug).toBe(models);
    const variants = firm.products.flatMap(p => p.sizes);
    expect(new Set(variants.map(v => v.id)).size, slug).toBe(count);
    for (const { spec } of variants) {
      expect(spec.currency).toBe("USD");
      expect(spec.sources.length).toBeGreaterThan(0);
      const euros = spec.market === "CFD" && (slug === "ftmo" || slug === "brightfunded" && spec.size !== 1000);
      expect(spec.priceCurrency ?? spec.currency).toBe(euros ? "EUR" : "USD");
      if (slug === "fundingpips") expect(spec.price).toBeUndefined();
      else if (spec.name === "Free $1K Challenge") expect(spec.price).toBe(0);
      else expect(spec.price).toBeGreaterThan(0);
    }
  }
});

it("preserves the GOAT promo and appends FTMO fees without replacing old revisions", async () => {
  const [ftmo] = await library("ftmo");
  const challenge = ftmo.products.find(p => p.name === "FTMO Challenge: 2-Step")!;
  expect(challenge.sizes[0]).toMatchObject({
    revision: 2, spec: { size: 10000, priceCurrency: "EUR", price: 89 },
  });
  const [goat] = await library("goat-funded-trader");
  expect(goat.products.find(p => p.name === "2 Step Promo")!.sizes[0].spec.price).toBe(99);
});
