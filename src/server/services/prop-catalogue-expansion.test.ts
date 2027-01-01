import { expect, it, vi } from "vitest";
import { prisma } from "@/server/db";
import { library, listing } from "./prop-catalogue.service";

vi.mock("@/server/guards", () => ({ requireUser: async () => ({ id: "reader" }) }));

const coverage = {
  thinkcapital: 20, "city-traders-imperium": 17, "finotive-funding": 32,
  "instant-funding": 47, "for-traders": 15, aquafunded: 1, "lark-funding": 2,
  "blueberry-funded": 70, "top-one-trader": 27, "oneup-trader": 10,
  "uprofit-trader": 8, daytraders: 37, "funderpro-futures": 3,
  "the-trading-pit": 5, "blue-guardian-futures": 17,
};

it("publishes sourced USD fees and distinct sizes through the catalogue reader", async () => {
  const firms = await library();
  for (const [slug, count] of Object.entries(coverage)) {
    const firm = firms.find(f => f.slug === slug)!;
    const sizes = firm.products.flatMap(p => p.sizes);
    expect(new Set(sizes.map(v => v.id)).size, slug).toBeGreaterThanOrEqual(count);
    for (const product of firm.products) {
      for (const { spec } of product.sizes) {
        expect(spec.market).toBe(product.market);
        expect(spec.currency).toBe("USD");
        expect(spec.price).toBeGreaterThan(0);
        expect(spec.sources.length).toBeGreaterThan(0);
      }
    }
  }
  const blueberry = listing(firms.find(f => f.slug === "blueberry-funded")!);
  expect(new Set(blueberry.products.map(p => p.market))).toEqual(new Set(["CFD", "FUTURES"]));
});

it("preserves unpriced versions while showing new fees to catalogue readers", async () => {
  for (const [slug, name, size, price] of [
    ["fundednext", "Rapid Daily", 25000, 64.99],
    ["topstep", "Trading Combine", 100000, 99],
    ["the5ers", "High Stakes · New", 25000, 176],
    ["myfundedfutures", "Signature", 10000, 233],
    ["tradeify", "Select", 50000, 165],
    ["goat-funded-trader", "2 Step Promo", 100000, 99],
    ["fxify", "One Phase", 5000, 59],
  ] as const) {
    const [firm] = await library(slug);
    const selected = firm.products.find(p => p.name === name)!.sizes.find(v => v.spec.size === size)!;
    const original = await prisma.propSpecification.findUniqueOrThrow({ where: { id: selected.id + ":1" } });
    expect(original.snapshot).not.toHaveProperty("price");
    expect(selected.revision).toBe(2);
    expect(selected.spec.price).toBe(price);
  }
});
