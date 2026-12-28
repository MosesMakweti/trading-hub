import { prisma } from "@/server/db";
import { brand as brandSchema } from "@/domain/prop-firms/catalogue";

export const identityInclude = { catalogue: { select: { brand: true } } } as const;
export function firmIdentity(entry: {
  logoUrl: string | null;
  accentColor: string | null;
  catalogue?: { brand: unknown } | null;
}) {
  const brand = brandSchema.safeParse(entry.catalogue?.brand).data;
  return {
    logoUrl: brand?.assets.find((a) => a.kind === "icon" && a.status === "official")?.path ?? entry.logoUrl,
    accentColor: entry.accentColor ?? brand?.primary ?? null,
  };
}

// The account picker includes legacy firms and never implies current programme availability.
export async function listActiveDirectoryEntries() {
  const entries = await prisma.propFirmDirectoryEntry.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: { catalogue: { select: { brand: true, checkedAt: true, markets: { select: { market: true } } } } },
  });
  return entries.map((entry) => {
    const { catalogue, ...row } = entry;
    return {
      ...row,
      ...firmIdentity(entry),
      markets: [
        ...new Set([...row.markets, ...(catalogue?.checkedAt ? catalogue.markets.map((m) => m.market) : [])]),
      ],
    };
  });
}
