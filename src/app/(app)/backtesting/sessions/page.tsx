import { requireUser } from "@/server/guards";
import { listLibrary } from "@/server/services/simulation/session-library.service";
import { FadeIn } from "@/components/shared/motion";
import { SimulationNav } from "@/components/simulation/simulation-nav";
import { SessionLibrary } from "@/components/simulation/session-library";
import { ModuleHero } from "@/components/brand/module-hero";

/** Every backtesting session the trader has: Strategy Lab, Prop Firm and legacy runs. */
export default async function SessionLibraryPage() {
  const user = await requireUser();
  const sessions = await listLibrary(user.id, { scope: "all" });
  return (
    <FadeIn className="mx-auto max-w-6xl space-y-6">
      <ModuleHero scene="replay" eyebrow="Market replay · simulation" title="Sessions" description="All your backtests in one place. Rename, duplicate, archive or delete them. Archived sessions can be restored at any time." size="sm" />
      <SimulationNav />
      <SessionLibrary sessions={sessions} />
    </FadeIn>
  );
}
