"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { showDisciplineFeedback } from "@/components/discipline/discipline-feedback";
import { ChevronRight, Loader2, Plus } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useDebouncedAutosave, type SaveState } from "@/hooks/use-debounced-autosave";
import { useWorkspaceEditable } from "@/components/journal/workspace/editable-context";
import { BehaviourLabelPicker } from "@/components/journal/workspace/behaviour-label-picker";
import { TradeImageBucket } from "@/components/journal/workspace/trade-image-bucket";
import { Block, QuestionRow, ReviewGroup, Saving, YesNo } from "@/components/today-v3/review/review-ui";
import { OverridesBlock, PlanVsActualBlock, ResultBlock } from "@/components/today-v3/review/review-outcome";
import {
  completeReviewAction,
  loadV3ReviewAction,
  setReviewIntentAction,
  updateReviewFieldsAction,
} from "@/actions/trade-review-v3.actions";
import { loadTradeBehaviourLabelsAction, setTradeBehaviourLabelsAction } from "@/actions/behaviour-labels.actions";
import { setReviewLifecycleStatusAction } from "@/actions/trade-review.actions";
import { recordCancelledIdeaAsMissed } from "@/actions/opportunity.actions";
import { MissOutcomeForm } from "@/components/journal/opportunity/miss-outcome-form";
import { MISS_REASON_LABELS, MISSED_OUTCOME_LABELS, type MissReason, type MissedOutcome } from "@/types/opportunity";
import { ADHERENCE_QUESTIONS } from "@/domain/trades/adherence";
import { REVIEW_STATE_LABEL, type ReviewState } from "@/domain/trades/review-state";
import type { V3ReviewDTO } from "@/server/services/trade-review-v3.service";

type Intent = NonNullable<V3ReviewDTO["tradeIntent"]>;

const INTENTS: { value: Intent; label: string }[] = [
  { value: "PLANNED", label: "Planned" },
  { value: "FOMO", label: "FOMO" },
  { value: "REVENGE", label: "Revenge" },
  { value: "BOREDOM", label: "Boredom" },
  { value: "IMPULSE", label: "Impulsive" },
  { value: "MANUAL_OVERRIDE", label: "Manual override" },
];

const STATE_TONE: Record<ReviewState, string> = {
  NOT_AVAILABLE: "border-border text-muted-foreground",
  CANCELLED: "border-border text-muted-foreground",
  INTERIM_AVAILABLE: "border-warning/50 text-warning",
  INTERIM_REVIEWED: "border-primary/40 text-primary",
  FINAL_REVIEW_REQUIRED: "border-danger/50 text-danger",
  FINAL_REVIEW_COMPLETE: "border-success/50 text-success",
};

/**
 * Today V3 — the Review stage, in four groups (Redesign Phase 5):
 *   OUTCOME (derived: result, plan vs actual, overrides, after charts)
 *   · EXECUTION QUALITY (process adherence, behaviour labels)
 *   · DECISION QUALITY (motive, would-take-again)
 *   · LESSONS (well / improve / key lesson) → Complete.
 * Derived facts come from trade-review-v3.service (read-only here); each
 * concept is asked once and stored in its existing canonical column.
 */
export function ReviewStage({ tradeId, dateKey }: { tradeId: string; dateKey: string }) {
  const [data, setData] = useState<V3ReviewDTO | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const r = await loadV3ReviewAction(tradeId);
    if (r.success) {
      setData(r.data);
      setError(null);
    } else setError(r.error);
  }, [tradeId]);

  useEffect(() => {
    let active = true;
    void loadV3ReviewAction(tradeId).then((r) => {
      if (!active) return;
      if (r.success) setData(r.data);
      else setError(r.error);
    });
    return () => {
      active = false;
    };
  }, [tradeId]);

  const changed = useCallback(async () => {
    await reload();
  }, [reload]);

  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (!data) return <Loader2 className="size-4 animate-spin text-muted-foreground" />;
  if (data.state === "CANCELLED") return <CancelledReview data={data} dateKey={dateKey} onChanged={changed} />;
  if (data.state === "NOT_AVAILABLE") {
    return <p className="text-sm text-muted-foreground">Review opens once the trade is entered.</p>;
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">Trade review</span>
        <span className={cn("rounded-md border px-1.5 py-0.5 font-mono text-[11px] tracking-wide uppercase", STATE_TONE[data.state])}>
          {REVIEW_STATE_LABEL[data.state]}
        </span>
        {data.hasEarlierReview && (
          <span className="text-xs text-muted-foreground">An earlier review was saved before the trade fully closed — finish the final review.</span>
        )}
        {!data.closed && (
          <span className="text-xs text-muted-foreground">Position still open — this is an interim review.</span>
        )}
      </header>

      <ReviewGroup title="Outcome" hint="Calculated from the trade — nothing to answer.">
        <ResultBlock data={data} />
        <PlanVsActualBlock data={data} />
        <OverridesBlock data={data} />
        <Block title="After-trade charts">
          <TradeImageBucket tradeId={data.tradeId} category="AFTER" label="What price did next" requireTimeframe layout="stack" />
        </Block>
      </ReviewGroup>

      <ReviewGroup title="Execution quality" hint="Did I carry out the plan? Judge the process, not the result.">
        <ProcessBlock data={data} dateKey={dateKey} onChanged={changed} />
        <BehaviourBlock data={data} dateKey={dateKey} onChanged={changed} />
      </ReviewGroup>

      <ReviewGroup title="Decision quality" hint="Was it the right trade to take?">
        <MotiveBlock data={data} dateKey={dateKey} onChanged={changed} />
        <WouldTakeAgainBlock data={data} dateKey={dateKey} onChanged={changed} />
      </ReviewGroup>

      <ReviewGroup title="Lessons" hint="What to keep and what to change.">
        <LessonsBlock data={data} dateKey={dateKey} />
      </ReviewGroup>

      <CompleteBar data={data} dateKey={dateKey} onChanged={changed} />
    </div>
  );
}

// ── Shared bits ──────────────────────────────────────────────────────────────

// ── PROCESS ──────────────────────────────────────────────────────────────────

function ProcessBlock({ data, dateKey, onChanged }: { data: V3ReviewDTO; dateKey: string; onChanged: () => Promise<void> }) {
  const editable = useWorkspaceEditable();
  const [answers, setAnswers] = useState<Record<string, boolean>>(data.adherenceAnswers);
  const [state, setState] = useState<SaveState>("idle");

  async function set(key: string, value: boolean) {
    const next = { ...answers };
    if (next[key] === value) delete next[key];
    else next[key] = value;
    setAnswers(next);
    setState("saving");
    const r = await updateReviewFieldsAction(dateKey, data.tradeId, { adherenceAnswers: next });
    if (!r.success) {
      setState("error");
      toast.error(r.error);
      return;
    }
    setState("saved");
    await onChanged();
  }

  return (
    <Block title="Process" aside={<Saving state={state} />}>
      <p className="text-xs text-muted-foreground">Judge the process, not the result.</p>
      {ADHERENCE_QUESTIONS.map((q) => (
        <QuestionRow key={q.key} prompt={q.prompt}>
          <YesNo
            value={q.key in answers ? (answers[q.key] ? "yes" : "no") : null}
            onChange={(v) => set(q.key, v === "yes")}
            disabled={!editable}
          />
        </QuestionRow>
      ))}
    </Block>
  );
}

// ── MOTIVE ───────────────────────────────────────────────────────────────────

function MotiveBlock({
  data,
  dateKey,
  onChanged,
}: {
  data: V3ReviewDTO;
  dateKey: string;
  onChanged: () => Promise<void>;
}) {
  const editable = useWorkspaceEditable();
  const [value, setValue] = useState<Intent | null>(data.tradeIntent);
  const [pending, start] = useTransition();

  function choose(next: Intent) {
    const v = next === value ? null : next;
    setValue(v);
    start(async () => {
      const r = await setReviewIntentAction(dateKey, data.tradeId, { tradeIntent: v });
      if (!r.success) {
        toast.error(r.error);
        setValue(data.tradeIntent);
        return;
      }
      await onChanged();
    });
  }

  return (
    <Block title="Motive" aside={pending ? <Loader2 className="size-3.5 animate-spin" /> : value ? null : "Required"}>
      <p className="text-sm">What actually drove me to take this trade?</p>
      {data.reasonForTrade && (
        <p className="text-xs text-muted-foreground">
          Before the trade you wrote why it made sense: &ldquo;{data.reasonForTrade}&rdquo;
        </p>
      )}
      <div className="flex flex-wrap gap-1.5">
        {INTENTS.map((o) => (
          <Button
            key={o.value}
            type="button"
            size="xs"
            variant={value === o.value ? (o.value === "PLANNED" ? "default" : "destructive") : "outline"}
            aria-pressed={value === o.value}
            disabled={!editable || pending}
            onClick={() => choose(o.value)}
          >
            {o.label}
          </Button>
        ))}
      </div>
    </Block>
  );
}

// ── BEHAVIOUR ────────────────────────────────────────────────────────────────

function BehaviourBlock({ data, dateKey, onChanged }: { data: V3ReviewDTO; dateKey: string; onChanged: () => Promise<void> }) {
  const editable = useWorkspaceEditable();
  const [pickerKey, setPickerKey] = useState(0);
  const [pending, start] = useTransition();

  function add(labelId: string) {
    start(async () => {
      const attached = await loadTradeBehaviourLabelsAction(data.tradeId);
      const r = await setTradeBehaviourLabelsAction(dateKey, data.tradeId, {
        labelIds: Array.from(new Set([...attached.map((l) => l.id), labelId])),
      });
      if (!r.success) {
        toast.error(r.error);
        return;
      }
      setPickerKey((k) => k + 1);
      await onChanged();
    });
  }

  return (
    <Block title="Behaviour">
      {data.labelSuggestions.length > 0 && editable && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-muted-foreground">Suggested</span>
          {data.labelSuggestions.map((s) => (
            <button
              key={s.labelId}
              type="button"
              title={s.reason}
              disabled={pending}
              onClick={() => add(s.labelId)}
              className="inline-flex items-center gap-1 rounded-full border border-dashed border-primary/50 px-2.5 py-0.5 text-xs text-primary hover:bg-primary/10 disabled:opacity-50"
            >
              <Plus className="size-3" />
              {s.name}
            </button>
          ))}
        </div>
      )}
      <BehaviourLabelPicker key={pickerKey} dateKey={dateKey} tradeId={data.tradeId} />
    </Block>
  );
}

// ── REFLECTION ───────────────────────────────────────────────────────────────

function ReflectionField({
  data,
  dateKey,
  field,
  label,
  placeholder,
}: {
  data: V3ReviewDTO;
  dateKey: string;
  field: keyof V3ReviewDTO["reflection"];
  label: string;
  placeholder: string;
}) {
  const editable = useWorkspaceEditable();
  const [value, setValue] = useState(data.reflection[field] ?? "");
  const state = useDebouncedAutosave({
    value,
    serialize: (v) => v,
    save: (v) => updateReviewFieldsAction(dateKey, data.tradeId, { [field]: v }),
    onError: (m) => toast.error(m),
  });
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5">
        <label className="text-xs text-muted-foreground">{label}</label>
        <Saving state={state} />
      </div>
      <Textarea
        rows={2}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={editable ? placeholder : "Not captured."}
        disabled={!editable}
        aria-label={label}
        className="resize-y"
      />
    </div>
  );
}

function WouldTakeAgainBlock({ data, dateKey, onChanged }: { data: V3ReviewDTO; dateKey: string; onChanged: () => Promise<void> }) {
  const editable = useWorkspaceEditable();
  const [again, setAgain] = useState<boolean | null>(data.wouldTakeAgain);
  const [state, setState] = useState<SaveState>("idle");

  async function choose(v: boolean) {
    const next = again === v ? null : v;
    setAgain(next);
    setState("saving");
    const r = await updateReviewFieldsAction(dateKey, data.tradeId, { wouldTakeAgain: next });
    if (!r.success) {
      setState("error");
      toast.error(r.error);
      return;
    }
    setState("saved");
    await onChanged();
  }

  return (
    <Block title="Hindsight" aside={state === "idle" && again == null ? "Required" : <Saving state={state} />}>
      <QuestionRow prompt="Knowing only what I knew at entry, would I take this setup again?">
        <YesNo value={again == null ? null : again ? "yes" : "no"} onChange={(v) => choose(v === "yes")} disabled={!editable} />
      </QuestionRow>
    </Block>
  );
}

function LessonsBlock({ data, dateKey }: { data: V3ReviewDTO; dateKey: string }) {
  return (
    <Block title="Reflection" aside="Optional">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <ReflectionField data={data} dateKey={dateKey} field="whatWentWell" label="What did I do well?" placeholder="Process you'd repeat." />
        <ReflectionField data={data} dateKey={dateKey} field="whatCouldImprove" label="What needs improvement?" placeholder="One concrete thing." />
        <ReflectionField
          data={data}
          dateKey={dateKey}
          field="psychLessonsLearned"
          label="Key lesson"
          placeholder="The one takeaway."
        />
      </div>
      {data.legacyReflection.length > 0 && (
        <details className="group rounded-lg border border-border">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-2.5 py-1.5 text-xs select-none">
            <ChevronRight className="size-3.5 text-muted-foreground transition-transform group-open:rotate-90" />
            More · legacy reflection ({data.legacyReflection.length})
          </summary>
          <dl className="space-y-2 border-t border-border p-2.5 text-sm">
            {data.legacyReflection.map((r) => (
              <div key={r.label}>
                <dt className="text-xs text-muted-foreground">{r.label}</dt>
                <dd className="whitespace-pre-wrap">{r.text}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </Block>
  );
}

// ── COMPLETE ─────────────────────────────────────────────────────────────────

function CompleteBar({ data, dateKey, onChanged }: { data: V3ReviewDTO; dateKey: string; onChanged: () => Promise<void> }) {
  const editable = useWorkspaceEditable();
  const [pending, start] = useTransition();
  const final = data.closed;
  const blocked = final && data.missing.length > 0;

  function complete() {
    start(async () => {
      const r = await completeReviewAction(dateKey, data.tradeId);
      if (!r.success) {
        toast.error(r.error);
        return;
      }
      if (r.mode === "FINAL") showDisciplineFeedback(r.discipline, "Review complete.");
      else toast.success("Interim review saved — the final review opens once the position closes.");
      await onChanged();
    });
  }

  if (!editable) return null;
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="text-xs text-muted-foreground">
        {data.state === "FINAL_REVIEW_COMPLETE" ? (
          <span className="text-success">Final review complete{data.reviewedAt ? ` · ${new Date(data.reviewedAt).toLocaleString()}` : ""}.</span>
        ) : final ? (
          blocked ? (
            <>
              <span className="font-medium text-foreground">Still needed: </span>
              {data.missing.map((m) => m.label).join(" · ")}
            </>
          ) : (
            "Everything required is answered. Reflection text is optional."
          )
        ) : (
          "Interim review — it won't count as the final review once the position fully closes."
        )}
      </div>
      {data.state !== "FINAL_REVIEW_COMPLETE" && (
        <Button type="button" size="sm" onClick={complete} disabled={pending || blocked} className="shrink-0 gap-1.5">
          {pending && <Loader2 className="size-3.5 animate-spin" />}
          {final ? "Complete review" : data.state === "INTERIM_REVIEWED" ? "Update interim review" : "Save interim review"}
        </Button>
      )}
    </div>
  );
}

// ── CANCELLED ────────────────────────────────────────────────────────────────

function CancelledReview({ data, dateKey, onChanged }: { data: V3ReviewDTO; dateKey: string; onChanged: () => Promise<void> }) {
  const editable = useWorkspaceEditable();
  const [reason, setReason] = useState(data.cancellationReason ?? "");
  const state = useDebouncedAutosave({
    value: reason,
    serialize: (v) => v,
    save: async (v) => {
      const r = await setReviewLifecycleStatusAction(dateKey, data.tradeId, {
        status: "CANCELLED_NEVER_TRIGGERED",
        cancellationReason: v.trim() || null,
      });
      if (r.success) void onChanged();
      return r;
    },
    onError: (m) => toast.error(m),
  });
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        This idea was cancelled before entry — there is no execution, risk or exit to review and no result is recorded.
      </p>
      <div className="space-y-1">
        <div className="flex items-center gap-1.5">
          <label className="text-xs text-muted-foreground">Why was it cancelled?</label>
          <Saving state={state} />
        </div>
        <Textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} disabled={!editable} />
      </div>
      <ReflectionField data={data} dateKey={dateKey} field="psychLessonsLearned" label="Key lesson (optional)" placeholder="What did this idea teach you?" />
      <RecordAsMissed data={data} dateKey={dateKey} editable={editable} onChanged={onChanged} />
    </div>
  );
}

/**
 * Phase 4 — a cancelled idea is NOT automatically a missed opportunity. Only
 * when the trader says the setup was real and they didn't take it is a
 * separate MISSED opportunity recorded from this idea; the Trade stays a
 * cancelled Trade either way.
 */
function RecordAsMissed({
  data,
  dateKey,
  editable,
  onChanged,
}: {
  data: V3ReviewDTO;
  dateKey: string;
  editable: boolean;
  onChanged: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const recorded = data.recordedMissedOpportunity;
  if (recorded) {
    return (
      <p className="rounded-xl border border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
        Recorded as a missed opportunity
        {recorded.missReason ? ` — ${MISS_REASON_LABELS[recorded.missReason as MissReason]}` : ""}
        {recorded.missedOutcome ? ` · ${MISSED_OUTCOME_LABELS[recorded.missedOutcome as MissedOutcome]}` : ""}. This trade stays a cancelled idea.
      </p>
    );
  }
  if (!editable) return null;
  return open ? (
    <div className="space-y-1">
      <p className="text-xs text-muted-foreground">
        Was this a real setup you didn&apos;t take? Recording it keeps this cancelled idea as is and adds a separate missed opportunity.
      </p>
      <MissOutcomeForm
        dateKey={dateKey}
        onDone={() => setOpen(false)}
        onCancel={() => setOpen(false)}
        submitLabel="Record as missed opportunity"
        successMessage="Recorded as a missed opportunity — the idea stays cancelled."
        onSubmit={async (miss) => {
          const r = await recordCancelledIdeaAsMissed(data.tradeId, miss);
          if (!r.success) return r;
          await onChanged();
          return { success: true };
        }}
      />
    </div>
  ) : (
    <Button type="button" size="sm" variant="outline" className="gap-1.5" onClick={() => setOpen(true)}>
      <Plus className="size-3.5" />
      Record as missed opportunity
    </Button>
  );
}
