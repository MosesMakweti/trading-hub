import { prisma } from "@/server/db";
import { requireUser } from "@/server/guards";
import { affiliate, brand, currentOffer, terms, type Terms } from "@/domain/prop-firms/catalogue";

// Only public, immutable catalogue terms. Always recheck visibility, latest
// revision, effective dates, offers and user authorization on each request.
const validated = new Map<string, { source: string; spec: Terms }>();
function checkedTerms(id: string, value: unknown) {
  const serialized = JSON.stringify(value);
  const hit = validated.get(id);
  if (hit && hit.source === serialized) {
    // Return a fresh object, never a shared reference to a previous response.
    return structuredClone(hit.spec);
  }
  const parsed = terms.safeParse(value).data;
  if (parsed && serialized.length < 16384) {
    if (validated.size >= 1024) validated.clear();
    validated.set(id, { source: serialized, spec: structuredClone(parsed) });
  }
  return parsed;
}

export async function library(slug?: string) {
  await requireUser();
  const now = new Date();
  const rows = await prisma.propCatalogue.findMany({
    where:{ slug, OR:[{firm:{isActive:true}},{checkedAt:null}] },
    orderBy:{firm:{companyName:"asc"}},
    include:{
      firm:{select:{isActive:true, companyName:true, website:true}},
      markets:{orderBy:{market:"asc"},include:{
        models:{orderBy:{name:"asc"},include:{
          variants:{
            where:{OR:[{retiredAt:null},{retiredAt:{gt:now}}]},orderBy:{size:"asc"},
            include:{versions:{
              where:{verifiedAt:{lte:now},OR:[{effectiveAt:null},{effectiveAt:{lte:now}}]},
              orderBy:{revision:"desc"},take:1,
            }},
          },
        }},
      }},
    },
  });
  return rows.map(row=>{
    const published = row.checkedAt && row.checkedAt <= now && row.firm.isActive;
    const products = published ? row.markets.flatMap(m=>m.models.map(p=>({
      name:p.name, market:m.market, id:p.id,
      sizes:p.variants.flatMap(v=>{
        const revision=v.versions[0];
        if(!revision?.verifiedAt) return [];
        const spec=checkedTerms(revision.id, revision.snapshot);
        if(!spec || spec.market!==m.market || spec.name!==p.name || spec.size!==v.size || spec.currency!==v.currency){
          console.error("Invalid catalogue snapshot",revision.id);
          return [];
        }
        return [{
          id:v.id, specificationId:revision.id, revision:revision.revision, spec,
          verified:revision.verifiedAt.toISOString().slice(0,10),
          effective:revision.effectiveAt?.toISOString().slice(0,10),
          purchase:affiliate(v.affiliateUrl,p.affiliateUrl,row.affiliateUrl),
        }];
      }),
    }))).filter(p=>p.sizes.length) : [];
    const destination=affiliate(row.affiliateUrl);
    return {
      name:row.firm.companyName, slug:row.slug, website:affiliate(row.firm.website),
      brand:brand.parse(row.brand), products, destination,
      offer:products.length && destination ? currentOffer(row.offer,now) : null,
    };
  });
}
export type Firm = Awaited<ReturnType<typeof library>>[number];

// Only send index fields to the directory, never every specification.
export function listing(f:Firm){
  return {...f,products:f.products.map(p=>({
    name:p.name,market:p.market,sizes:p.sizes.map(v=>({size:v.spec.size,kind:v.spec.kind})),
  }))};
}
export type Listing = ReturnType<typeof listing>;
