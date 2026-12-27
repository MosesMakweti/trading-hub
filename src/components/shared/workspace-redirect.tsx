"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// A streaming layout may already have flushed its loading boundary when the
// destination is resolved. Keep a usable link during the client handoff.
export function WorkspaceRedirect({ href, label }: { href: string; label: string }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(href);
  }, [href, router]);
  return (
    <p role="status" className="mx-auto my-12 max-w-md text-center text-sm text-muted-foreground">
      Opening{" "}
      <a href={href} className="text-foreground underline underline-offset-4">
        {label}
      </a>
      …
    </p>
  );
}
