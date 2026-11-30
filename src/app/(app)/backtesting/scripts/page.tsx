import type { Metadata } from "next";

import { requireUser } from "@/server/guards";
import { FadeIn } from "@/components/shared/motion";
import { ModuleHero } from "@/components/brand/module-hero";
import { SimulationNav } from "@/components/simulation/simulation-nav";
import { ScriptWorkbench } from "@/components/scripting/script-workbench";

export const metadata: Metadata = { title: "Scripts · Backtesting" };

/** The script library and editor. Running on candles happens in a simulation terminal. */
export default async function ScriptsPage() {
  await requireUser();
  return (
    <FadeIn className="mx-auto max-w-7xl space-y-6">
      <ModuleHero scene="system" eyebrow="Research · simulation" title="Scripts" description="Write indicators and strategies in Traditorium Script — Pine Script®-style syntax, a documented subset of v6 (not TradingView’s Pine Script). Every save is kept as a version. To run a script on candles, open a Strategy Lab or Prop Firm terminal: the Scripts & Strategy Tester panel and the chart’s Indicators menu use it there, on candles you have already replayed." size="sm" />
      <SimulationNav />
      <div className="h-[70vh] min-h-[28rem] overflow-hidden rounded-xl border border-border bg-card [contain:inline-size]">
        <ScriptWorkbench />
      </div>
    </FadeIn>
  );
}
