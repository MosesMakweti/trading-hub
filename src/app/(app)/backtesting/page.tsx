import Link from "next/link";
import { ArrowRight, FlaskConical, History, Landmark } from "lucide-react";

import { requireUser } from "@/server/guards";
import { prisma } from "@/server/db";
import { listSimAccountSummaries } from "@/server/services/simulation/sim-state.service";
import { FadeIn } from "@/components/shared/motion";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { SimulationNav } from "@/components/simulation/simulation-nav";
import { SimAccountCard } from "@/components/simulation/account-card";
import { HeroStat, HeroStatGrid, ModuleHero } from "@/components/brand/module-hero";
import { ArtStrip } from "@/components/brand/art-strip";

/**
 * Backtesting home — the entry to the simulation environment, independent of
 * the live Today/Journal areas. Shows the products and the accounts the
 * trader is working in right now.
 */
export default async function BacktestingHomePage() {
  const user = await requireUser();
  const [accounts, legacyRuns, datasets] = await Promise.all([
    listSimAccountSummaries(user.id),
    prisma.backtestRun.count({ where: { userId: user.id } }),
    prisma.historicalDataset.count({ where: { userId: user.id, status: "READY" } }),
  ]);
  const inProgress = accounts.filter((a) => !a.archived && (a.status === "ACTIVE" || a.status === "CREATED")).slice(0, 6);
  const lab = accounts.filter((a) => a.product === "STRATEGY_LAB");
  const prop = accounts.filter((a) => a.product === "PROP_FIRM");

  return (
    <FadeIn className="mx-auto max-w-6xl space-y-8">
      <ModuleHero
        scene="replay"
        eyebrow="Market replay environment · simulation"
        icon={History}
        title="Backtesting"
        description="Trade historical markets minute by minute with simulated accounts. Nothing here reaches your live accounts or journal."
      >
        <HeroStatGrid>
          <HeroStat label="In progress" value={inProgress.length} size="lg" tone={inProgress.length > 0 ? "highlight" : "default"} />
          <HeroStat label="Strategy backtests" value={lab.length} tone="muted" caption={`${lab.filter((a) => a.status === "ACTIVE").length} active`} />
          <HeroStat label="Prop challenges" value={prop.length} tone="muted" caption={`${prop.filter((a) => a.kind === "FUNDED" && a.status === "ACTIVE").length} funded`} />
          <HeroStat label="Datasets ready" value={datasets} tone="muted" />
        </HeroStatGrid>
      </ModuleHero>
      <SimulationNav />

      <section aria-label="Products" className="grid gap-4 md:grid-cols-2">
        <Link href="/backtesting/lab" className="group lift relative isolate overflow-hidden rounded-xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/40">
          <ArtStrip scene="research" />
          <div className="flex items-center gap-2">
            <FlaskConical className="size-4 text-primary" aria-hidden />
            <h2 className="font-semibold">Strategy Lab</h2>
            <ArrowRight className="ml-auto size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Backtest a strategy on historical data with orders, stops and a simulated balance, then review the results in R and money.</p>
          <p className="mt-4 font-mono text-xs text-muted-foreground tabular-nums">
            {lab.length} backtest{lab.length === 1 ? "" : "s"} · {lab.filter((a) => a.status === "ACTIVE").length} active
          </p>
        </Link>
        <Link href="/backtesting/prop" className="group lift relative isolate overflow-hidden rounded-xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/40">
          <ArtStrip scene="floor" />
          <div className="flex items-center gap-2">
            <Landmark className="size-4 text-primary" aria-hidden />
            <h2 className="font-semibold">Prop Firm Simulator</h2>
            <ArrowRight className="ml-auto size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Buy a simulated challenge, pass its phases under the firm&apos;s rules, trade the funded account, take payouts, or breach.</p>
          <p className="mt-4 font-mono text-xs text-muted-foreground tabular-nums">
            {prop.length} account{prop.length === 1 ? "" : "s"} · {prop.filter((a) => a.kind === "FUNDED" && a.status === "ACTIVE").length} funded
          </p>
        </Link>
        <div className="rounded-xl border border-dashed border-border p-5 md:col-span-2">
          <div className="flex items-center gap-2">
            <History className="size-4 text-muted-foreground" aria-hidden />
            <h2 className="font-semibold">Historical data</h2>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {datasets === 0
              ? "Import an MT5 M1 export for each instrument you want to replay."
              : `${datasets} instrument dataset${datasets === 1 ? "" : "s"} ready to replay.`}
          </p>
          <Link href="/backtesting/data" className="mt-4 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline">
            {datasets === 0 ? "Import data" : "Manage data"}
          </Link>
        </div>
      </section>

      <section aria-labelledby="in-progress" className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="in-progress" className="text-lg font-semibold">In progress</h2>
          <Link href="/backtesting/sessions" className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            All sessions — manage, archive or delete →
          </Link>
        </div>
        {inProgress.length === 0 ? (
          <EmptyState
            size="compact"
            icon={FlaskConical}
            title="Nothing running yet"
            description="Replay a strategy on historical data, or run a simulated prop-firm challenge."
            action={
              <div className="flex flex-wrap gap-2">
                <Button size="sm" nativeButton={false} render={<Link href="/backtesting/lab" />}>
                  Start a backtest
                </Button>
                <Button size="sm" variant="outline" nativeButton={false} render={<Link href="/backtesting/prop" />}>
                  Start a challenge
                </Button>
              </div>
            }
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {inProgress.map((a) => <SimAccountCard key={a.id} account={a} />)}
          </div>
        )}
      </section>

      {legacyRuns > 0 && (
        <p className="text-sm text-muted-foreground">
          You have {legacyRuns} backtest run{legacyRuns === 1 ? "" : "s"} from the earlier Today-based workflow.{" "}
          <Link href="/backtesting/legacy" className="font-medium text-foreground underline-offset-4 hover:underline">Open legacy runs</Link>
        </p>
      )}
    </FadeIn>
  );
}
