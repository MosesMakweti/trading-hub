import { expect, it } from "vitest";
import { prisma } from "@/server/db";
import { loadFunding } from "./funding";
import { money } from "./money";

it("distinguishes missing amounts, zero, and non-USD balances", () => {
  expect(money(null)).toBe("—");
  expect(money(0)).toBe("$0.00");
  expect(money(-312.45, "EUR")).toMatch(/^-EUR\s312.45$/);
});

it("keeps evaluation capital separate, uses paid net receipts and isolates portfolios", async () => {
  const [owner, other] = await Promise.all(
    ["owner", "other"].map((name) =>
      prisma.user.create({
        data: { email: `funding-${Date.now()}-${name}@example.com` },
      }),
    ),
  );
  try {
    const firm = await prisma.userPropFirm.create({
      data: {
        userId: owner.id,
        identityKind: "CUSTOM",
        customCompanyName: "Fixture",
        marketCategory: "CFD",
      },
    });
    const date = new Date(Date.now() - 14 * 86400000);
    for (const currency of ["USD", "EUR"]) {
      const funded = currency === "EUR";
      const account = await prisma.propFirmAccount.create({
        data: {
          userId: owner.id,
          userPropFirmId: firm.id,
          displayName: currency,
          marketCategory: "CFD",
          modelType: "TWO_PHASE",
          accountSize: 50000,
          startingBalance: 50000,
          accountCurrency: currency,
          status: funded ? "FUNDED" : "ACTIVE",
          createdAt: date,
        },
      });
      if (funded)
        await prisma.payout.create({
          data: {
            accountId: account.id,
            grossPayout: 800,
            netReceived: 640,
            status: "PAID",
            paidDate: date,
          },
        });
    }
    expect((await loadFunding(owner.id)).totals).toEqual([
      { currency: "EUR", capital: 50000, paid: 640 },
      { currency: "USD", capital: null, paid: null },
    ]);
    expect(await loadFunding(other.id)).toEqual({ totals: [], linked: [] });
  } finally {
    await prisma.user.deleteMany({
      where: { id: { in: [owner.id, other.id] } },
    });
  }
});
