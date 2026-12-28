import { prisma } from "@/server/db";
import { auth } from "@/server/auth";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await auth())?.user?.id) return new Response(null, { status: 401 });
  const row = await prisma.propMark.findUnique({
    where: { id: (await params).id },
  });
  return row
    ? new Response(new Uint8Array(row.content), {
        headers: {
          "Content-Type": "image/png",
          "Cache-Control": "private, max-age=86400",
          "X-Content-Type-Options": "nosniff",
        },
      })
    : new Response(null, { status: 404 });
}
