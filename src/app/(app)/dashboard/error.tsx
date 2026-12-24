"use client";
import Link from "next/link";

export default function DashboardError({ reset }: { reset: () => void }) {
  return (
    <section className="glass mx-auto max-w-xl rounded-2xl p-6 space-y-4" role="alert">
      <h1 className="text-xl font-semibold">Dashboard unavailable</h1>
      <p>We couldn’t load your trading data. Check Today for your latest limits and positions.</p>
      <div className="flex gap-5 items-center">
        <button className="rounded-lg bg-primary px-4 py-3 text-primary-foreground" onClick={reset}>
          Try again
        </button>
        <Link href="/today">Open Today →</Link>
      </div>
    </section>
  );
}
