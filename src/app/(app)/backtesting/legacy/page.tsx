import { requireUser } from "@/server/guards";
import { listBacktestRunOverviews } from "@/server/services/backtest-run.service";
import { listStrategies } from "@/server/services/strategies.service";
import { FadeIn } from "@/components/shared/motion";
import { SimulationNav } from "@/components/simulation/simulation-nav";
import { BacktestingOverview } from "@/components/backtesting/backtesting-overview";
import { CreateBacktestRunDialog } from "@/components/backtesting/create-backtest-run-dialog";
import type { BacktestStrategyOptionDTO } from "@/types/backtesting";
import { ModuleHero } from "@/components/brand/module-hero";

export default async function LegacyBacktestingPage() {
  const user = await requireUser();
  const [runs, strategyRows] = await Promise.all([listBacktestRunOverviews(user.id), listStrategies(user.id)]);

  // Strategy Lab is the only source of strategies; archived ones aren't offered for new runs.
  const strategies: BacktestStrategyOptionDTO[] = strategyRows
    .filter((s) => s.status !== "ARCHIVED")
    .map((s) => ({ id: s.id, name: s.name, version: s.version, applicableAssets: s.applicableAssets }));

  return (
    <FadeIn className="mx-auto max-w-6xl space-y-6">
      <ModuleHero scene="replay" eyebrow="Market replay · simulation" title="Legacy backtest runs" description="Runs journaled with the Today workflow, before Strategy Lab. They stay fully readable here. New backtests use Strategy Lab, with simulated accounts, orders and money." size="sm"
        actions={runs.length > 0 ? <div className="rounded-xl bg-white/90 p-1 text-foreground dark:bg-card/90"><CreateBacktestRunDialog strategies={strategies} /></div> : undefined}
      />
      <SimulationNav />
      <BacktestingOverview runs={runs} strategies={strategies} />
    </FadeIn>
  );
}
