"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { saveReviewPsychologyAction } from "@/actions/trade-review-v3.actions";
import { PSYCHOLOGY_QUESTIONS } from "@/domain/psychology/questions";
import type { PsychologyAnswerMap } from "@/domain/psychology/review-adapter";
import type { V3ReviewDTO } from "@/server/services/trade-review-v3.service";

export function PsychologyBlock({
  data,
  onChanged,
}: {
  data: V3ReviewDTO;
  onChanged: () => Promise<void>;
}) {
  const router = useRouter();
  const p = data.psychology;
  const [draft, setDraft] = useState<PsychologyAnswerMap>({});
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const suggestions: Record<string, [string | null, string]> = {
    fomo: [
      data.tradeIntent === "PLANNED" || data.tradeIntent === "FOMO"
        ? p.derived.fomo
        : null,
      "Recorded motive",
    ],
    alignedWithBias: [
      p.derived.alignedWithBias,
      "Entry direction vs recorded daily bias",
    ],
    riskManaged: [p.riskHint, data.risk.reason],
    followedExitPlan: [p.exitHint, data.exit.reason],
  };
  const answers: PsychologyAnswerMap = {};
  for (const q of PSYCHOLOGY_QUESTIONS) {
    const v = draft[q.key] ?? p.stored[q.key];
    if (
      q.type === "choice"
        ? q.options.some((o) => o.value === v)
        : typeof v === "number" && v >= q.min && v <= q.max
    )
      answers[q.key] = v;
  }
  const unconfirmed: PsychologyAnswerMap = {};
  for (const [key, [hint]] of Object.entries(suggestions)) {
    if (hint && answers[key] === undefined) unconfirmed[key] = hint;
  }
  const count = Object.keys(answers).length;
  const dirty = Object.keys(draft).length > 0;
  function answer(key: string, value: string | number) {
    setError("");
    setDraft((prev) => ({ ...prev, [key]: value }));
  }
  function save() {
    setError("");
    start(async () => {
      try {
        const result = await saveReviewPsychologyAction(
          data.dateKey,
          data.tradeId,
          { answers },
        );
        if (!result.success) return setError(result.error);
        if (!result.complete)
          return setError("Answer all eight questions before saving.");
        await onChanged();
        setDraft({});
        router.refresh();
        toast.success("Psychology assessment saved");
      } catch {
        setError(
          "Could not confirm the save. Your answers are still here. Please retry.",
        );
      }
    });
  }
  return (
    <details className="group rounded-xl border border-border bg-background/30">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 p-3 text-sm">
        <ChevronDown className="size-4 group-open:rotate-180" aria-hidden />
        <strong>Psychology</strong>
        <span className="text-xs text-muted-foreground">
          {p.retrospective ? "Retrospective" : "Trade-day assessment"}
        </span>
        <span className="ml-auto text-xs font-medium tabular-nums">
          {dirty
            ? count + "/8 · Unsaved"
            : p.complete
              ? "Complete · " + p.percent + "% · " + p.grade
              : "Not assessed · 0/8"}
        </span>
      </summary>
      <div className="space-y-3 px-3 pb-3">
        <p className="text-xs text-muted-foreground">
          {p.assessedOn ? "First saved " + p.assessedOn + ". " : ""}
          Optional. Confirm or change each suggestion. The score is saved
          separately from the trade review.
        </p>
        {Object.keys(unconfirmed).length > 0 && (
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => {
              setError("");
              setDraft((prev) => ({ ...prev, ...unconfirmed }));
            }}
          >
            Confirm suggestions ({Object.keys(unconfirmed).length})
          </Button>
        )}
        {PSYCHOLOGY_QUESTIONS.map((q) => {
          const [hint, reason] = suggestions[q.key] ?? [];
          const value = draft[q.key] ?? p.stored[q.key];
          return (
            <fieldset
              key={q.key}
              disabled={pending}
              className="min-w-0 border-t border-border pt-2"
            >
              <legend className="sr-only">{q.prompt}</legend>
              <div className="flex flex-wrap items-center gap-2">
                <div className="min-w-0 flex-[1_1_15rem] text-sm">
                  {q.prompt}
                  <div className="text-xs text-muted-foreground">
                    {hint && (
                      <span>
                        Suggested {hint} · {reason}{" "}
                      </span>
                    )}
                    {draft[q.key] !== undefined && answers[q.key] != null ? (
                      <span className="text-primary">
                        Your answer · {value}
                      </span>
                    ) : p.stored[q.key] != null &&
                      draft[q.key] === undefined ? (
                      "Saved answer"
                    ) : null}
                  </div>
                </div>
                {q.type === "choice" ? (
                  <div className="flex flex-wrap gap-1">
                    {q.options.map((o) => (
                      <Button
                        key={o.value}
                        type="button"
                        className="min-h-10 min-w-12"
                        variant={value === o.value ? "default" : "outline"}
                        aria-pressed={value === o.value}
                        onClick={() => answer(q.key, o.value)}
                      >
                        {o.label}
                      </Button>
                    ))}
                  </div>
                ) : (
                  <input
                    type="number"
                    inputMode="numeric"
                    className="h-10 w-24 rounded-lg border border-border bg-background px-2 tabular-nums"
                    aria-label={q.prompt}
                    placeholder="1–100"
                    min={q.min}
                    max={q.max}
                    value={value ?? ""}
                    aria-invalid={
                      value !== undefined && answers[q.key] === undefined
                    }
                    onChange={(e) =>
                      answer(
                        q.key,
                        e.target.value === "" ? "" : Number(e.target.value),
                      )
                    }
                  />
                )}
              </div>
            </fieldset>
          );
        })}
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {count}/8 answered {dirty && "· Unsaved"}
          </span>
          <Button
            type="button"
            onClick={save}
            disabled={
              pending || count !== PSYCHOLOGY_QUESTIONS.length || !dirty
            }
          >
            {pending
              ? "Saving…"
              : p.complete
                ? "Update assessment"
                : "Save assessment"}
          </Button>
        </div>
      </div>
    </details>
  );
}
