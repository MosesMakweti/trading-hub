import { z } from "zod";

/** One answer on the Plan's strategy analysis board (Redesign Phase 4). */
export const timeframeAnalysisPatchSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("scenario"), scenarioId: z.string().min(1).nullable() }),
  z.object({
    kind: z.literal("checkpoint"),
    timeframeId: z.string().min(1),
    checkpointId: z.string().min(1),
    checked: z.boolean(),
  }),
  z.object({
    kind: z.literal("notes"),
    timeframeId: z.string().min(1),
    notes: z.string().max(10_000, "Keep the analysis under 10,000 characters."),
  }),
]);
