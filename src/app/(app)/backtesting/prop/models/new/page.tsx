import { requireUser } from "@/server/guards";
import { FadeIn } from "@/components/shared/motion";
import { SimulationNav } from "@/components/simulation/simulation-nav";
import { FirmModelBuilder } from "@/components/simulation/prop/firm-model-builder";
import { ModuleHero } from "@/components/brand/module-hero";

export default async function NewFirmModelPage() {
  await requireUser();
  return (
    <FadeIn className="mx-auto max-w-5xl space-y-6">
      <ModuleHero scene="floor" eyebrow="Capital management" title="Custom firm model" description="Describe a firm’s rules — phases, loss limits, drawdown model, funded terms. Each challenge freezes the version it was bought on, so later edits never change it." size="sm" />
      <SimulationNav />
      <FirmModelBuilder />
    </FadeIn>
  );
}
