import { expect, it } from "vitest";
import { prisma } from "@/server/db";
import { createManualCommitment } from "./edge-review-commitment.service";
import {
  createReplayReviewSession,
  startReplayReviewSession,
  completeReplayReviewSession,
  finalizeEdgeReview,
} from "./replay-review.service";
import { loadPractice } from "./mindset-practice";

it("uses finalized commitments and dated reflections only for the current trader", async () => {
  const [owner, other] = await Promise.all(
    ["a", "b"].map((key) =>
      prisma.user.create({
        data: { email: `practice-${key}-${Date.now()}@example.com` },
      }),
    ),
  );
  try {
    const session = await createReplayReviewSession(owner.id, {
      reviewType: "WEEKLY",
      startDate: "2026-08-03",
      endDate: "2026-08-09",
    });
    await createManualCommitment(owner.id, session.id, {
      category: "EXECUTION",
      title: "Wait for confirmation",
      description: null,
      priority: "HIGH",
    });
    await startReplayReviewSession(owner.id, session.id);
    await completeReplayReviewSession(owner.id, session.id);
    await finalizeEdgeReview(owner.id, session.id);
    await prisma.tradingDay.create({
      data: {
        userId: owner.id,
        date: new Date("2026-08-12"),
        dayCarryForward: "Respect the stop",
      },
    });
    const context = await loadPractice(owner.id);
    expect(context.days).toMatchObject([
      { date: "2026-08-12", dayCarryForward: "Respect the stop" },
    ]);
    expect(context.commitments).toMatchObject([
      { title: "Wait for confirmation" },
    ]);
    expect(await loadPractice(other.id)).toMatchObject({
      days: [],
      commitments: [],
      total: 0,
      moods: [],
      records: [],
    });
  } finally {
    await prisma.user.deleteMany({
      where: { id: { in: [owner.id, other.id] } },
    });
  }
});
