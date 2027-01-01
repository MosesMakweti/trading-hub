import { auth } from "@/server/auth";
import { personalImage } from "@/server/services/workspace-background";

export async function GET(_request: Request, { params }: { params: Promise<{ generation: string }> }) {
  const uid = (await auth())?.user?.id;
  if (!uid) return new Response(null, { status: 401 });
  try {
    const bytes = await personalImage(uid, (await params).generation);
    if (!bytes) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(bytes), { headers: {
      "Cache-Control": "private, no-store",
      "Content-Type": "image/webp",
      "Content-Security-Policy": "sandbox; default-src 'none'",
      "X-Content-Type-Options": "nosniff",
    } });
  } catch (error) {
    return new Response(null, { status: error instanceof Error && error.name === "MediaNotFoundError" ? 404 : 502 });
  }
}
