import { prisma } from "@/server/db";
import { utcDateToKey } from "@/lib/date";
import {
  PRE_TRADE_MOOD_TAG_LABELS,
  PRE_TRADE_MOOD_TAGS,
} from "@/domain/psychology/pre-trade-mood";
import {
  getActiveCommitmentsForToday,
  getAdherenceSummaries,
} from "./edge-review-commitment.service";

async function currentCommitments(userId: string) {
  const { weekly, monthly } = await getActiveCommitmentsForToday(userId);
  const active = [...weekly, ...monthly];
  const adherence = await getAdherenceSummaries(userId, active);
  return active.map(({ id, title, reviewType }) => ({
    id,
    title,
    reviewType,
    current: adherence.get(id)?.current,
  }));
}

// Keep optional Journal and review context independent of session availability.
export async function loadPractice(userId: string) {
  const [reviews, trades, days] = await Promise.allSettled([
    currentCommitments(userId),
    prisma.trade.findMany({
      where: { userId, deletedAt: null },
      take: 30,
      orderBy: [
        { tradeDate: "desc" },
        { executionMinutes: "desc" },
        { id: "desc" },
      ],
      select: {
        id: true,
        tradeDate: true,
        assetSymbol: true,
        preTradeMoodTags: true,
        preTradeMoodIntensity: true,
        preTradeMoodNote: true,
        psychPostTradeReflection: true,
        psychLessonsLearned: true,
        psychWhatToWorkOn: true,
        psychPreTradeMindset: true,
        psychology: { select: { psychologyPercent: true, grade: true } },
      },
    }),
    prisma.tradingDay.findMany({
      where: {
        userId,
        OR: [
          { dayWentWell: { not: null } },
          { dayToImprove: { not: null } },
          { dayMainLesson: { not: null } },
          { dayCarryForward: { not: null } },
        ],
      },
      orderBy: { date: "desc" },
      take: 5,
      select: {
        date: true,
        dayWentWell: true,
        dayToImprove: true,
        dayMainLesson: true,
        dayCarryForward: true,
      },
    }),
  ]);
  const rows = trades.status === "fulfilled" ? trades.value : [];
  const moods = PRE_TRADE_MOOD_TAGS.map((tag) => ({
    label: PRE_TRADE_MOOD_TAG_LABELS[tag],
    count: rows.filter((t) => t.preTradeMoodTags.includes(tag)).length,
  }))
    .filter((m) => m.count)
    .sort((a, b) => b.count - a.count);
  return {
    commitments: reviews.status === "fulfilled" ? reviews.value : null,
    days:
      days.status === "fulfilled"
        ? days.value.map(({ date, ...notes }) => ({
            date: utcDateToKey(date),
            ...notes,
          }))
        : null,
    total: trades.status === "fulfilled" ? rows.length : null,
    tagged: rows.filter((t) => t.preTradeMoodTags.length).length,
    moods,
    records: rows
      .filter(
        (t) =>
          t.preTradeMoodTags.length ||
          t.preTradeMoodIntensity ||
          t.preTradeMoodNote ||
          t.psychology ||
          t.psychPreTradeMindset ||
          t.psychPostTradeReflection ||
          t.psychLessonsLearned ||
          t.psychWhatToWorkOn,
      )
      .map(({ tradeDate, preTradeMoodTags, ...t }) => ({
        ...t,
        date: utcDateToKey(tradeDate),
        tags: preTradeMoodTags.map((tag) => PRE_TRADE_MOOD_TAG_LABELS[tag]),
      })),
  };
}
export type Practice = Awaited<ReturnType<typeof loadPractice>>;
