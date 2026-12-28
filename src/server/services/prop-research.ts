import { prisma } from "@/server/db";
import { Prisma } from "@prisma/client";
import { terms, offer, brand } from "@/domain/prop-firms/catalogue";
import { z } from "zod";
import sharp from "sharp";
import { randomUUID } from "node:crypto";
export function curator(id: string) {
  return (
    !!id &&
    process.env.PROP_CURATOR_IDS?.split(",")
      .map((x) => x.trim())
      .includes(id) === true
  );
}
const url = z.url({ protocol: /^https$/ });
export const draft = z.strictObject({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  company: z.string().trim().min(1),
  website: url,
  active: z.boolean(),
  retired: z.boolean(),
  brand,
  offer: offer.nullable(),
  firmLink: url.nullable(),
  productLink: url.nullable(),
  variantLink: url.nullable(),
  terms,
  base: z.number().int().nonnegative(),
  checked: z.string().nullable(),
});
export async function propose(
  uid: string,
  data: unknown,
  logo?: File,
  source?: string,
) {
  if (!curator(uid)) throw Error("Administrator only");
  const d = draft.parse(data);
  let png: Buffer | undefined;
  if (logo?.size) {
    if (logo.size > 700000 || logo.type !== "image/png")
      throw Error("Use a PNG under 700 KB");
    const pic = sharp(Buffer.from(await logo.arrayBuffer()), {
      limitInputPixels: 4000000,
    });
    if ((await pic.metadata()).format !== "png") throw Error("PNG required");
    png = await pic.png().toBuffer();
  }
  return prisma.$transaction(async (tx) => {
    if (png) {
      const id = randomUUID();
      await tx.propMark.create({ data: { id, content: new Uint8Array(png) } });
      d.brand.assets.unshift({
        kind: "icon",
        path: "/api/prop-mark/" + id,
        format: "png",
        source: url.parse(source),
        status: "official",
        checked: new Date().toISOString().slice(0, 10),
      });
    }
    return tx.propProposal.create({
      data: { author: uid, payload: d as Prisma.InputJsonValue },
    });
  });
}
export async function review(uid: string, id: string, action: string) {
  if (!curator(uid)) throw Error("Administrator only");
  return prisma.$transaction(
    async (tx) => {
      const row = await tx.propProposal.findUniqueOrThrow({ where: { id } });
      const d = draft.parse(row.payload);
      const now = new Date();
      const update = (state: string) =>
        tx.propProposal.update({
          where: { id, state: row.state },
          data: { state, reviewer: uid },
        });
      if (action === "submit" && row.state === "Research" && row.author === uid)
        return update("Review");
      if (
        action === "reject" &&
        ["Research", "Review", "Approved"].includes(row.state)
      )
        return update("Rejected");
      if (action === "approve" && row.state === "Review" && row.author !== uid)
        return update("Approved");
      if (
        action !== "publish" ||
        row.state !== "Approved" ||
        row.reviewer !== uid ||
        uid === row.author
      )
        throw Error("Independent approval required");
      if (
        d.offer &&
        (new Date(d.offer.verified) > now || new Date(d.offer.expires) <= now)
      )
        throw Error("Invalid promotion period");
      const { slug, terms: s } = d;
      const existing = await tx.propCatalogue.findUnique({
        where: { slug },
        include: { firm: true },
      });
      if ((existing?.checkedAt?.toISOString() ?? null) !== d.checked)
        throw Error("Firm has changed since research. Reload current terms.");
      const markets = [
        ...new Set([...(existing?.firm.markets ?? []), s.market]),
      ];
      const logo = d.brand.assets.find(
        (a) => a.kind === "icon" && a.status === "official",
      )?.path;
      const identity = {
        website: d.website,
        companyName: d.company,
        isActive: d.active,
        lastVerifiedAt: now,
        markets,
        logoUrl: logo,
        accentColor: d.brand.primary,
      };
      await tx.propFirmDirectoryEntry.upsert({
        where: { slug },
        create: { slug, ...identity },
        update: identity,
      });
      const profile = {
        brand: d.brand,
        affiliateUrl: d.firmLink,
        offer: d.offer ?? Prisma.DbNull,
        checkedAt: now,
      };
      await tx.propCatalogue.upsert({
        where: { slug },
        create: { slug, ...profile },
        update: profile,
      });
      const market = await tx.propMarket.upsert({
        where: { firmSlug_market: { firmSlug: slug, market: s.market } },
        create: { id: randomUUID(), firmSlug: slug, market: s.market },
        update: {},
      });
      const product = await tx.propProduct.upsert({
        where: { marketId_name: { marketId: market.id, name: s.name } },
        create: {
          id: randomUUID(),
          name: s.name,
          marketId: market.id,
          affiliateUrl: d.productLink,
        },
        update: { affiliateUrl: d.productLink },
      });
      const key = { productId: product.id, size: s.size, currency: s.currency };
      const variant = {
        affiliateUrl: d.variantLink,
        retiredAt: d.retired ? now : null,
      };
      const v = await tx.propVariant.upsert({
        where: { productId_size_currency: key },
        create: { id: randomUUID(), ...key, ...variant },
        update: variant,
        include: { versions: { orderBy: { revision: "desc" }, take: 1 } },
      });
      if ((v.versions[0]?.revision ?? 0) !== d.base)
        throw Error("Stale version");
      await tx.propSpecification.create({
        data: {
          id: randomUUID(),
          variantId: v.id,
          revision: d.base + 1,
          snapshot: s as Prisma.InputJsonValue,
          verifiedAt: now,
          effectiveAt: now,
        },
      });
      return update("Published");
    },
    { isolationLevel: "Serializable" },
  );
}
