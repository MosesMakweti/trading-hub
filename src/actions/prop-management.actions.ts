"use server";
import { requireUser } from "@/server/guards";
import { enrol, manage } from "@/server/services/prop-management";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
export async function saveProp(
  id: string | null,
  data: Record<string, string>,
) {
  const user = await requireUser();
  try {
    const a =
      id === null
        ? await enrol(user.id, data)
        : await manage(user.id, id, data);
    revalidatePath("/prop-firms", "layout");
    return {
      href: a ? "/prop-firms/" + a.userPropFirmId + "/accounts/" + a.id : null,
    };
  } catch (e) {
    if (e instanceof ZodError)
      return {
        error: e.issues
          .map((i) => i.path.join(".") + " · " + i.message)
          .join(", "),
      };
    return {
      error:
        e instanceof Error && e.constructor === Error && e.message.length < 140
          ? e.message
          : "Could not save. Refresh and check your details.",
    };
  }
}

export async function countAffiliateClick(id: string, consent: boolean) {
  await requireUser();
  if (consent !== true) return;
  const { prisma } = await import("@/server/db");
  const { affiliate } = await import("@/domain/prop-firms/catalogue");
  const variant = await prisma.propVariant.findUnique({
    where: { id },
    include: { product: { include: { market: { include: { firm: true } } } } },
  });
  if (
    !variant ||
    !affiliate(
      variant.affiliateUrl,
      variant.product.affiliateUrl,
      variant.product.market.firm.affiliateUrl,
    )
  )
    return;
  await prisma.propVariant.update({
    where: { id },
    data: { outboundClicks: { increment: 1 } },
  });
}
