import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { requireUser } from "@/server/guards";
import { getProgressSummary } from "@/server/services/goals.service";
import { FadeIn } from "@/components/shared/motion";
import { GoalRing } from "@/components/goals/goal-ring";

import { AchievementBadge } from "@/components/achievements/achievement-badge";
import { AchievementCabinet } from "@/components/achievements/achievement-cabinet";
import { formatDateKeyLong } from "@/lib/date";

/**
 * Achievement Cabinet — every achievement, earned or still ahead. Unlocks
 * are permanent; nothing here is ever counted from profit, R or win rate.
 */
export default async function AchievementsPage() {
  const user = await requireUser();
  const { achievements: o } = await getProgressSummary(user.id);
  const latest = o.recent[0] ?? null;

  const next = o.achievements
    .filter((a) => !a.unlocked && a.progress > 0)
    .sort((a, b) => b.progress / b.target - a.progress / a.target)[0];
  return (
    <FadeIn className="space-y-5">
      <section className="capital-hero">
        <div className="growth-banner cabinet-summary">
          <GoalRing value={o.unlocked} target={o.total} size={134}>
            <strong>{o.percent}%</strong>
            <span>earned</span>
          </GoalRing>
          <div>
            <small>Milestone record</small>
            <h2>
              {o.unlocked} of {o.total} earned
            </h2>
            <p>
              Qualifying days, trading discipline, journal entries and completed
              goals.
            </p>
            <Link href="/goals">Review your goal →</Link>
          </div>
        </div>
        <div className="glass panel milestone-feature">
          {latest ? (
            <>
              <small>Latest achievement</small>
              <div className="flex gap-3 items-center">
                <AchievementBadge
                  icon={latest.icon}
                  level={latest.level}
                  size="lg"
                />
                <div>
                  <h2>{latest.title}</h2>
                  {latest.achievedOn && (
                    <p>{formatDateKeyLong(latest.achievedOn)}</p>
                  )}
                </div>
              </div>
              <p>{latest.description}</p>
            </>
          ) : (
            <>
              <small>Getting started</small>
              <h2>Your first milestone</h2>
              <p>
                Complete a qualifying goal day, write a journal entry or review
                a trade to earn your first badge.
              </p>
              <Link href="/journal">
                Open Journal{" "}
                <ArrowUpRight aria-hidden size={15} className="inline-block" />
              </Link>
            </>
          )}
          {next && (
            <p className="border-t pt-3">
              In progress · {next.title} · {next.progress}/{next.target}{" "}
              {next.unit}
            </p>
          )}
        </div>
      </section>
      <AchievementCabinet overview={o} />
    </FadeIn>
  );
}
