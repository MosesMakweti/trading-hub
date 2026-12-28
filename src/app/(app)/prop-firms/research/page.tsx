import { requireUser } from "@/server/guards";
import {
  curator,
  propose,
  review,
  draft,
} from "@/server/services/prop-research";
import { prisma } from "@/server/db";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import "@/components/prop-firms/manage.css";
const path = "/prop-firms/research";
async function submit(data: FormData) {
  "use server";
  const uid = (await requireUser()).id;
  if (!curator(uid)) notFound();
  try {
    if (data.has("payload"))
      await propose(
        uid,
        JSON.parse(String(data.get("payload"))),
        data.get("file") as File,
        String(data.get("source")),
      );
    else if (data.get("checked"))
      await review(uid, String(data.get("id")), String(data.get("action")));
    else throw Error();
  } catch {
    redirect(path + "?error=1");
  }
  redirect(path);
}
export default async function Research({
  searchParams,
}: {
  searchParams: Promise<{ v?: string; error?: string }>;
}) {
  const uid = (await requireUser()).id;
  if (!curator(uid)) notFound();
  const { v, error } = await searchParams;
  const variants = await prisma.propVariant.findMany({
    include: {
      product: {
        include: { market: { include: { firm: { include: { firm: true } } } } },
      },
      versions: { orderBy: { revision: "desc" }, take: 1 },
    },
    orderBy: { size: "asc" },
  });
  const item = variants.find((x) => x.id === v) ?? variants[0];
  const c = item?.product.market.firm;
  const initial =
    item && c
      ? {
          slug: c.slug,
          company: c.firm.companyName,
          website: c.firm.website,
          active: c.firm.isActive,
          retired: !!item.retiredAt,
          brand: c.brand,
          offer: c.offer,
          firmLink: c.affiliateUrl,
          productLink: item.product.affiliateUrl,
          variantLink: item.affiliateUrl,
          base: item.versions[0]?.revision ?? 0,
          checked: c.checkedAt?.toISOString() ?? null,
          terms: item.versions[0]?.snapshot,
        }
      : {};
  const rows = await prisma.propProposal.findMany({
    orderBy: { updatedAt: "desc" },
    take: 50,
  });
  return (
    <section className="pa mx-auto max-w-4xl">
      <Link href="/prop-firms">← Portfolio</Link>
      <h1>Catalogue research</h1>
      {error && (
        <p role="alert">
          Check the specification, official sources, current revision and
          reviewer permissions. No change was published.
        </p>
      )}
      <form className="pa-form">
        <select name="v" aria-label="Current variant" defaultValue={item?.id}>
          {variants.map((x) => (
            <option key={x.id} value={x.id}>
              {x.product.market.firmSlug} · {x.product.name} · {x.size}{" "}
              {x.currency}
            </option>
          ))}
        </select>
        <button className="pa-btn">Load current record</button>
      </form>
      <form action={submit} className="pa-form" key={item?.id}>
        <p>
          Enter researched terms and official sources. For a new size or model
          use base 0. For a new firm also set checked to null, replace the slug
          and remove all inherited branding, links and offers.
        </p>
        <label>
          Proposed record · JSON
          <textarea
            className="min-h-96 w-full font-mono text-xs"
            name="payload"
            defaultValue={JSON.stringify(initial, null, 2)}
          />
        </label>
        <label>
          Official icon
          <input type="file" name="file" accept="image/png" />
        </label>
        <label>
          Icon source
          <input name="source" type="url" />
        </label>
        <button className="pa-btn">Save research</button>
      </form>
      {await Promise.all(
        rows.map(async (row) => {
          const d = draft.parse(row.payload);
          const variant = variants.find(
            (x) =>
              x.product.market.firmSlug === d.slug &&
              x.product.market.market === d.terms.market &&
              x.product.name === d.terms.name &&
              x.size === d.terms.size &&
              x.currency === d.terms.currency,
          );
          const count = variant
            ? await prisma.propFirmAccount.count({
                where: { specification: { variantId: variant.id } },
              })
            : 0;
          return (
            <article key={row.id} className="pa-panel">
              <b>
                {d.company} · {d.terms.name} · {d.terms.size} · {row.state}
              </b>
              <small>{count} linked accounts keep their saved versions.</small>
              {d.terms.sources.map((x) => (
                <a
                  href={x}
                  key={x}
                  target="_blank"
                  rel="noreferrer"
                  className="break-all underline"
                >
                  {x}
                </a>
              ))}
              <details>
                <summary>Compare saved terms with proposal</summary>
                <pre className="whitespace-pre-wrap break-all text-xs">
                  {JSON.stringify(
                    { current: variant?.versions[0]?.snapshot, proposal: d },
                    null,
                    2,
                  )}
                </pre>
              </details>
              {!["Published", "Rejected"].includes(row.state) && (
                <form className="pa-row" action={submit}>
                  <input type="hidden" name="id" value={row.id} />
                  <label>
                    <input type="checkbox" name="checked" required /> Reviewed
                    sources and brand rights
                  </label>
                  {row.state === "Research" && row.author === uid && (
                    <button name="action" value="submit">
                      Submit for review
                    </button>
                  )}
                  {row.state === "Review" && row.author !== uid && (
                    <button name="action" value="approve">
                      Approve
                    </button>
                  )}
                  {row.state === "Approved" && row.reviewer === uid && (
                    <button name="action" value="publish">
                      Publish revision
                    </button>
                  )}
                  <button name="action" value="reject">
                    Reject
                  </button>
                </form>
              )}
            </article>
          );
        }),
      )}
    </section>
  );
}
