import { requireUser } from "@/server/guards";
import { listNoteDateKeys } from "@/server/services/journal.service";
import { listDailyPerformanceSummaries } from "@/server/services/close-day.service";
import { getTraderTodayKey } from "@/server/services/trader-time.service";
import { JournalCalendar } from "@/components/journal/journal-calendar";
import { FadeIn } from "@/components/shared/motion";
import { JournalHero } from "@/components/journal/journal-hero";

export default async function JournalPage() {
  const user = await requireUser();

  const [noteDates, dailyPerformance, todayKey] = await Promise.all([
    listNoteDateKeys(user.id),
    listDailyPerformanceSummaries(user.id),
    getTraderTodayKey(user.id),
  ]);

  return (
    <FadeIn className="mx-auto max-w-6xl space-y-6">
      <JournalHero days={dailyPerformance} noteDayCount={noteDates.length} todayKey={todayKey} />
      <JournalCalendar noteDates={noteDates} dailyPerformance={dailyPerformance} todayKey={todayKey} />
    </FadeIn>
  );
}
