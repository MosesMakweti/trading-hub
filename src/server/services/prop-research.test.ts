import { it, expect, vi } from "vitest";
import { prisma } from "@/server/db";
import { propose, review } from "./prop-research";
it("protects research, requires independent signoff and rejects stale publication", async () => {
  vi.stubEnv("PROP_CURATOR_IDS", "researcher,editor");
  try {
    const firm = await prisma.propCatalogue.findUniqueOrThrow({
      where: { slug: "fundednext" },
      include: { firm: true },
    });
    const v = await prisma.propSpecification.findUniqueOrThrow({
      where: { id: "fundednext:CFD:Stellar 2-Step:6000:USD:1" },
    });
    const input = {
      slug: firm.slug,
      company: firm.firm.companyName,
      website: firm.firm.website,
      active: true,
      retired: false,
      brand: firm.brand,
      terms: v.snapshot,
      base: 0,
      checked: firm.checkedAt?.toISOString(),
      offer: null,
      firmLink: null,
      variantLink: null,
      productLink: null,
    };
    await expect(propose("trader", input)).rejects.toThrow();
    const proposal = await propose("researcher", input);
    try {
      await review("researcher", proposal.id, "submit");
      await expect(
        review("researcher", proposal.id, "approve"),
      ).rejects.toThrow();
      await review("editor", proposal.id, "approve");
      await expect(review("editor", proposal.id, "publish")).rejects.toThrow(
        "Stale version",
      );
      expect(
        await prisma.propSpecification.findUnique({ where: { id: v.id } }),
      ).toEqual(v);
    } finally {
      await prisma.propProposal.delete({ where: { id: proposal.id } });
    }
    // Exercise publication in a rollback-only transaction so immutable
    // catalogue versions never accumulate in the shared test database.
    const current = await prisma.propSpecification.count({where:{variantId:v.variantId}});
    const next = await propose("researcher", {...input, base:current});
    try {
      await review("researcher", next.id, "submit");
      await review("editor", next.id, "approve");
      const rollback = new Error("Roll back test publication");
      await expect(prisma.$transaction(async tx => {
        const nested = vi.spyOn(prisma, "$transaction").mockImplementationOnce(fn => fn(tx));
        try {
          expect((await review("editor", next.id, "publish")).state).toBe("Published");
          expect(await tx.propSpecification.count({where:{variantId:v.variantId}})).toBe(current+1);
          expect(await tx.propSpecification.findUnique({where:{id:v.id}})).toEqual(v);
        } finally {
          nested.mockRestore();
        }
        throw rollback;
      })).rejects.toBe(rollback);
    } finally {
      await prisma.propProposal.delete({where:{id:next.id}});
    }
  } finally {
    vi.unstubAllEnvs();
  }
});
