import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Flag } from "lucide-react";

import { requireUser } from "@/server/guards";
import { getProgressSummary } from "@/server/services/goals.service";
import { formatDateKeyLong } from "@/lib/date";
import { FadeIn } from "@/components/shared/motion";

import { ActiveGoalPanel } from "@/components/goals/active-goal-panel";
import { GoalHistory } from "@/components/goals/goal-history";
import { NewGoalButton } from "@/components/goals/new-goal-button";
import { StreakOverview } from "@/components/goals/streak-overview";

/**
 * Goals — the trader's single consecutive-day commitment, its day-by-day
 * record and the goals that came before it. Everything is derived on the
 * server from activity Traditorium already records (goals.service).
 */
export default async function GoalsPage() {
  const user = await requireUser();
  const { goals, achievements } = await getProgressSummary(user.id);

  return (
    <FadeIn className="goals-home space-y-4">
      <div className="growth-tools">
        <small>{formatDateKeyLong(goals.todayKey)}</small>
        <Link href="/achievements">
          {achievements.unlocked} of {achievements.total} achievements{" "}
          <ArrowUpRight aria-hidden size={15} className="inline-block" />
        </Link>
      </div>
      {goals.active ? (
        <ActiveGoalPanel goal={goals.active} todayKey={goals.todayKey} />
      ) : (
        <div className="growth-banner goal-invite">
          <div>
            <small>One commitment at a time</small>
            <h2>
              {goals.history.length
                ? "Set your next goal"
                : "Build a trading routine"}
            </h2>
            <p>
              Choose what counts as a successful trading day and how many
              consecutive days to aim for.
            </p>
            <NewGoalButton todayKey={goals.todayKey} />
          </div>
          <div className="goal-guide">
            <Flag aria-hidden />
            <h3>How progress works</h3>
            <p>
              Routine, trade and review records count automatically. Mark any
              custom check-ins yourself.
            </p>
            <p>
              A missed day resets the streak. Your completed days stay in your
              history.
            </p>
          </div>
        </div>
      )}
      <h2>Across all goals</h2>
      <StreakOverview stats={goals.stats} active={goals.active} />

      <section aria-labelledby="goal-history-heading" className="glass panel">
        <h2 id="goal-history-heading" className="text-sm font-medium">
          Previous goals
        </h2>
        <div className="mt-3">
          <GoalHistory goals={goals.history} />
        </div>
      </section>
    </FadeIn>
  );
}
