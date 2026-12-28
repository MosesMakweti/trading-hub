import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { prisma } from "@/server/db";
import { affiliate, brand, currentOffer, matchesSize, terms } from "./catalogue";

it("validates every initial profile, hosted asset and version",async()=>{
  const firms=await prisma.propCatalogue.findMany();
  expect(firms.length).toBeGreaterThanOrEqual(25);
  for(const firm of firms){
    for(const asset of brand.parse(firm.brand).assets){
      expect(existsSync("public"+asset.path),asset.path).toBe(true);
    }
  }
  const versions=await prisma.propSpecification.findMany({
    where:{revision:1,verifiedAt:{not:null}},include:{variant:{include:{product:{include:{market:true}}}}},
  });
  expect(versions.length).toBeGreaterThanOrEqual(123);
  for(const row of versions){
    const spec=terms.parse(row.snapshot);
    expect(spec.size).toBe(row.variant.size);
    expect(spec.name).toBe(row.variant.product.name);
    expect(spec.market).toBe(row.variant.product.market.market);
  }
});

it("pins FundedNext phases to an immutable revision and separates markets",async()=>{
  const id="fundednext:CFD:Stellar 2-Step:6000:USD:1";
  const original=await prisma.propSpecification.findUniqueOrThrow({where:{id}});
  expect(original.snapshot).toMatchObject({
    price:59.99,daily:"5%",maximum:"10%",phases:[{target:"8%"},{target:"5%"}],
  });
  expect(await prisma.propMarket.count({where:{firmSlug:"fundednext"}})).toBe(2);
  await expect(prisma.propSpecification.update({where:{id},data:{revision:99}})).rejects.toThrow(/Append a new revision/);
});

it("keeps unknown terms and invalid or expired offers out of published results",()=>{
  expect(terms.safeParse({kind:"One-step",phases:[],sources:[]}).success).toBe(false);
  expect(affiliate("javascript:void(0)",null)).toBeNull();
  const fixture={code:"TEST",description:"fixture",verified:"2025-01-01T00:00:00Z",expires:"2025-05-01T00:00:00Z",source:"https://example.com"};
  expect(currentOffer(fixture,new Date("2025-02-01"))).toBeTruthy();
  expect(currentOffer(fixture,new Date("2025-05-01"))).toBeNull();
  expect(currentOffer({...fixture,verified:null},new Date("2025-02-01"))).toBeNull();
  expect(["$50,000","50K","50000"].every(q=>matchesSize(50000,q))).toBe(true);
  expect(matchesSize(5000,"50K")).toBe(false);
});

it("retains local, dated official marks and the FundedNext dark lockup", async () => {
  const profiles = await prisma.propCatalogue.findMany();
  const assets = profiles.flatMap(({ brand: profile }) => brand.parse(profile).assets);
  const official = assets.filter((asset) => asset.status === "official");
  expect(official.length).toBeGreaterThanOrEqual(16);
  for (const asset of official) {
    expect(asset.checked).toBeTruthy();
    expect(asset.path).toMatch(/^\/prop-firm-logos\/library\//);
    expect(asset.source).toMatch(/^https:\/\//);
  }
  expect(official.some((asset) => asset.path.endsWith("/fundednext.png") && asset.kind === "dark")).toBe(true);
});
