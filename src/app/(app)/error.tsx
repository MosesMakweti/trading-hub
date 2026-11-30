"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * App-wide error boundary (routes without their own error.tsx). Internal
 * details are never shown; the trader gets a calm, branded recovery path.
 * Nothing is written when a request fails this way.
 */
export default function AppError({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="glass relative mx-auto flex max-w-lg flex-col items-center gap-3 overflow-hidden rounded-2xl px-6 py-14 text-center">
      <svg aria-hidden viewBox="0 0 320 120" className="surface-grid pointer-events-none absolute inset-0 -z-10 size-full opacity-60 [mask-image:radial-gradient(70%_70%_at_50%_40%,black,transparent)]">
        <path d="M10 40 L 60 50 L 100 36 L 140 60 L 170 52 L 200 96 L 230 88 L 260 104 L 310 100" fill="none" stroke="var(--danger)" strokeOpacity={0.45} strokeWidth={2} />
      </svg>
      <div className="flex size-12 items-center justify-center rounded-xl bg-danger/12 ring-1 ring-danger/25">
        <AlertTriangle className="size-6 text-danger" aria-hidden />
      </div>
      <h2 className="text-lg font-semibold tracking-tight">This page couldn&apos;t be loaded</h2>
      <p className="max-w-sm text-sm text-muted-foreground">Something went wrong on our side. Nothing was changed. Try again, or head back to your dashboard.</p>
      <div className="mt-1 flex gap-2">
        <Button onClick={() => unstable_retry()}>Try again</Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/dashboard" />}>
          Dashboard
        </Button>
      </div>
    </div>
  );
}
