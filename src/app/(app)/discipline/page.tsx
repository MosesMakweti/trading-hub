import Link from "next/link";

import { requireUser } from "@/server/guards";
import { getDisciplineOverview } from "@/server/services/discipline-streaks.service";
import { formatDateKeyLong } from "@/lib/date";
import { FadeIn } from "@/components/shared/motion";
import { HeroStat, HeroStatGrid, ModuleHero } from "@/components/brand/module-hero";
import { Target } from "lucide-react";

const TRACK_LABEL: Record<string, string> = { routine: "Routine streak", review: "Review streak", adherence: "Rule streak" };
import { StreakCards } from "@/components/discipline/streak-cards";
import { ActivityCalendar } from "@/components/discipline/activity-calendar";
import { AchievementsGrid, LifetimeStats } from "@/components/discipline/achievements-grid";
import { StreakRules } from "@/components/discipline/streak-rules";

/**
 * Discipline — the trader's process record: current streaks, lifetime
 * totals, the activity calendar and achievements. Everything is derived on
 * the server from persisted records (discipline-streaks.service).
 */
export default async function DisciplinePage() {
  const user = await requireUser();
  const overview = await getDisciplineOverview(user.id);

  return (
    <FadeIn className="mx-auto max-w-[1600px] space-y-4">
      <ModuleHero
        scene="summit"
        eyebrow="Process over profit"
        icon={Target}
        title="Discipline"
        description={`Showing up, preparing, following your rules and reviewing your decisions · ${formatDateKeyLong(overview.todayKey)}`}
        size="md"
        actions={
          <div className="flex gap-4 text-xs font-medium">
            <Link href="/goals" className="text-white underline-offset-4 hover:underline">Your goal →</Link>
            <Link href="/achievements" className="text-white underline-offset-4 hover:underline">Achievements →</Link>
          </div>
        }
      >
        <HeroStatGrid>
          {Object.values(overview.tracks).map((tr, i) => (
            <HeroStat
              key={tr.key}
              label={TRACK_LABEL[tr.key] ?? tr.key}
              value={`${tr.current}d`}
              size={i === 0 ? "lg" : "md"}
              tone={tr.creditedToday ? "highlight" : "default"}
              caption={`best ${tr.longest}d · ${tr.total} total`}
            />
          ))}
          <HeroStat label="Reviews outstanding" value={overview.today.reviewsOutstanding} tone={overview.today.reviewsOutstanding > 0 ? "loss" : "muted"} />
        </HeroStatGrid>
      </ModuleHero>

      <StreakCards overview={overview} />
      <LifetimeStats overview={overview} />
      <ActivityCalendar days={overview.calendar} todayKey={overview.todayKey} />
      <AchievementsGrid achievements={overview.achievements} />
      <StreakRules timezone={overview.timezone} />
    </FadeIn>
  );
}
