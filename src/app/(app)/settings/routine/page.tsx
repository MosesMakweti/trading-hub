import { ListChecks } from "lucide-react";

import { requireUser } from "@/server/guards";
import { getOrCreateDefaultRoutine } from "@/server/services/routine.service";
import { getPreparationScheduleOverview } from "@/server/services/preparation.service";
import { getTraderTimezoneState } from "@/server/services/trader-time.service";
import { toPreparationSettingsDTO } from "@/server/services/preparation.mapper";
import { PreparationScheduleCard } from "@/components/settings/preparation-schedule-card";
import { FadeIn } from "@/components/shared/motion";
import { RoutineEditor, type RoutineSectionDTO } from "@/components/routine/routine-editor";
import { ModuleHero } from "@/components/brand/module-hero";

// Dedicated Settings area for the Pre-Session Routine template. Seeds a sensible
// default the first time. The trader customizes sections + items here; Today
// snapshots this template each day (P4).
export default async function RoutineSettingsPage() {
  const user = await requireUser();
  const [sections, overview, timezone] = await Promise.all([
    getOrCreateDefaultRoutine(user.id),
    getPreparationScheduleOverview(user.id),
    getTraderTimezoneState(user.id),
  ]);

  const dto: RoutineSectionDTO[] = sections.map((s) => ({
    id: s.id,
    title: s.title,
    collapsed: s.collapsed,
    items: s.items.map((i) => ({
      id: i.id,
      label: i.label,
      type: i.type,
      isMandatory: i.isMandatory,
    })),
  }));

  return (
    <FadeIn className="mx-auto max-w-3xl space-y-6 pb-16">
      <ModuleHero icon={ListChecks} scene="system" eyebrow="Settings" title="Pre-Session Routine" description="Your pre-market ritual. Build it into sections and items — you’ll run through it each day in Today before you trade." size="sm" />

      <PreparationScheduleCard initial={toPreparationSettingsDTO(overview, timezone)} />

      <RoutineEditor sections={dto} />
    </FadeIn>
  );
}
