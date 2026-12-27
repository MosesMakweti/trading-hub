"use client";

import { InstrumentLabel } from "@/components/brand/instrument-glyph";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, Loader2, RefreshCw, Trophy } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { RichTextEditor } from "@/components/plan/rich-text-editor";
import { ImageAttachments } from "@/components/media/image-attachments";
import { useDebouncedAutosave } from "@/hooks/use-debounced-autosave";
import { formatRR } from "@/components/journal/workspace/workspace-ui";
import { formatDateKeyShort } from "@/lib/date";
import { timeframeRoleLabel } from "@/domain/strategies/timeframe-role";
import {
  analysisProgress,
  buildTimeframeAnalysis,
  isStructureOutdated,
  type TimeframeAnalysisEntry,
  type TimeframeAnalysisSnapshot,
} from "@/domain/today/timeframe-analysis";
import {
  loadStrategyBoardAction,
  resyncTimeframeAnalysisAction,
  updateTimeframeAnalysisAction,
} from "@/actions/strategy-board.actions";
import type { StrategyBoardDTO } from "@/server/services/strategy-board.service";

/**
 * Today Plan · strategy analysis board (Redesign Phase 4). For one analysed
 * asset and its chosen strategy:
 *   1. Strategy refresher — framework, entry models, management (read from
 *      Strategy Lab) and the strategy's best real trades.
 *   2. One workspace per strategy timeframe, top-down (HTF → MTF → LTF):
 *      large chart screenshots, the timeframe's checkpoints as a checklist,
 *      and written analysis.
 * Answers are saved into a frozen snapshot on the asset analysis, so a saved
 * day never changes when the strategy is edited later.
 */
export function StrategyBoard({
  dateKey,
  analysisId,
  strategyId,
  initialSnapshot,
  readOnly,
}: {
  dateKey: string;
  analysisId: string;
  strategyId: string;
  initialSnapshot: TimeframeAnalysisSnapshot | null;
  readOnly: boolean;
}) {
  const [board, setBoard] = useState<StrategyBoardDTO | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<TimeframeAnalysisSnapshot | null>(
    initialSnapshot?.strategyId === strategyId ? initialSnapshot : null,
  );
  const [resyncing, startResync] = useTransition();

  useEffect(() => {
    let active = true;
    void loadStrategyBoardAction(strategyId).then((r) => {
      if (!active) return;
      if (r.success) setBoard(r.board);
      else setLoadError(r.error);
    });
    return () => {
      active = false;
    };
  }, [strategyId]);

  // What the trader sees: the frozen snapshot once started, else the live structure (nothing ticked).
  const view = useMemo<TimeframeAnalysisSnapshot | null>(() => {
    if (snapshot) return snapshot;
    if (!board) return null;
    return buildTimeframeAnalysis({ ...board.strategy, timeframes: board.timeframes }, new Date(0));
  }, [snapshot, board]);

  const outdated = !!(snapshot && board && isStructureOutdated(snapshot, { ...board.strategy, timeframes: board.timeframes }));

  const onSaved = useCallback((next: TimeframeAnalysisSnapshot) => setSnapshot(next), []);

  if (loadError) return <p className="text-sm text-danger">{loadError}</p>;
  if (!board || !view) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Loading strategy…
      </p>
    );
  }

  const progress = analysisProgress(view);

  return (
    <div className="space-y-5">
      <Refresher board={board} />
      {(board.scenarios.length > 0 || view.plannedScenario) && (
        <label className="block text-sm font-medium">
          Planned scenario
          <select
            className="mt-2 block w-full rounded-lg border bg-background p-2"
            disabled={readOnly || resyncing}
            value={view.plannedScenario?.id ?? ""}
            onChange={(e) => {
              const scenarioId = e.target.value || null;
              startResync(async () => {
                const r = await updateTimeframeAnalysisAction(dateKey, analysisId, { kind: "scenario", scenarioId });
                if (r.success) setSnapshot(r.snapshot);
                else toast.error(r.error);
              });
            }}
          >
            <option value="">No planned scenario</option>
            {view.plannedScenario && !board.scenarios.some((s) => s.id === view.plannedScenario?.id) && (
              <option disabled value={view.plannedScenario.id}>
                {view.plannedScenario.name} · archived
              </option>
            )}
            {board.scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} · {s.direction}
              </option>
            ))}
          </select>
          {view.plannedScenario && (
            <span className="text-xs text-muted-foreground">
              Recorded plan · {view.plannedScenario.name} · v{view.plannedScenario.revision}
            </span>
          )}
        </label>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-semibold text-muted-foreground">
          Top-down analysis · {view.strategyName}
          {snapshot && (
            <span className="ml-1 normal-case tracking-normal">
              (v{snapshot.strategyVersion} as of{" "}
              {new Date(snapshot.capturedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})
            </span>
          )}
        </h4>
        {progress.total > 0 && (
          <span className="text-xs text-muted-foreground tabular-nums">
            {progress.done}/{progress.total} checkpoints
          </span>
        )}
      </div>

      {outdated && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          <span>
            The strategy&apos;s timeframes or checkpoints changed after you started. This analysis keeps the version you worked
            from.
          </span>
          {!readOnly && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 gap-1.5 text-xs"
              disabled={resyncing}
              onClick={() =>
                startResync(async () => {
                  const r = await resyncTimeframeAnalysisAction(dateKey, analysisId);
                  if (r.success) {
                    setSnapshot(r.snapshot);
                    toast.success("Updated to the current strategy — your answers were kept where they still apply.");
                  } else toast.error(r.error);
                })
              }
            >
              <RefreshCw className={cn("size-3.5", resyncing && "animate-spin")} />
              Update to current strategy
            </Button>
          )}
        </div>
      )}

      {view.timeframes.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
          This strategy has no timeframes yet.{" "}
          <Link href={`/strategy-lab/${strategyId}`} className="font-medium text-primary hover:underline">
            Add them in Strategy Lab
          </Link>{" "}
          to get a workspace per timeframe here.
        </p>
      ) : (
        <div className="space-y-4">
          {view.timeframes.map((tf) => (
            <TimeframeWorkspace
              key={tf.timeframeId}
              dateKey={dateKey}
              analysisId={analysisId}
              entry={tf}
              readOnly={readOnly}
              onSaved={onSaved}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function TimeframeWorkspace({
  dateKey,
  analysisId,
  entry,
  readOnly,
  onSaved,
}: {
  dateKey: string;
  analysisId: string;
  entry: TimeframeAnalysisEntry;
  readOnly: boolean;
  onSaved: (next: TimeframeAnalysisSnapshot) => void;
}) {
  const [checked, setChecked] = useState<Set<string>>(() => new Set(entry.checked));
  const [notes, setNotes] = useState(entry.notes);
  const role = timeframeRoleLabel(entry.role, entry.roleLabel);

  function toggle(checkpointId: string, on: boolean) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (on) next.add(checkpointId);
      else next.delete(checkpointId);
      return next;
    });
    void updateTimeframeAnalysisAction(dateKey, analysisId, { kind: "checkpoint", timeframeId: entry.timeframeId, checkpointId, checked: on }).then((r) => {
      if (r.success) onSaved(r.snapshot);
      else {
        toast.error(r.error);
        setChecked((prev) => {
          const next = new Set(prev);
          if (on) next.delete(checkpointId);
          else next.add(checkpointId);
          return next;
        });
      }
    });
  }

  const notesState = useDebouncedAutosave({
    value: notes,
    serialize: (v) => v,
    save: async (v) => {
      const r = await updateTimeframeAnalysisAction(dateKey, analysisId, { kind: "notes", timeframeId: entry.timeframeId, notes: v });
      if (r.success) onSaved(r.snapshot);
      return r.success ? { success: true } : { success: false, error: r.error };
    },
    onError: (m) => toast.error(m),
  });

  const done = entry.checkpoints.filter((c) => checked.has(c.id)).length;

  return (
    <section className="rounded-xl border border-border/70 bg-background/40 p-3 sm:p-4" aria-label={`${entry.name} analysis`}>
      <header className="mb-3 flex flex-wrap items-center gap-2">
        {role && (
          <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-semibold text-primary">{role}</span>
        )}
        <h5 className="text-sm font-semibold">{entry.name}</h5>
        {entry.checkpoints.length > 0 && (
          <span className={cn("ml-auto text-xs tabular-nums", done === entry.checkpoints.length ? "text-success" : "text-muted-foreground")}>
            {done}/{entry.checkpoints.length}
          </span>
        )}
      </header>

      <ImageAttachments
        ownerType="DAILY_ASSET_ANALYSIS"
        ownerId={analysisId}
        category="CHART"
        fixedTimeframe={entry.name}
        layout="stack"
        prominent
        dropzoneTitle={`Add ${entry.name} chart screenshots`}
        disabled={readOnly}
        className="mb-3"
      />

      {entry.checkpoints.length > 0 && (
        <ul className="mb-3 space-y-1.5">
          {entry.checkpoints.map((c) => (
            <li key={c.id}>
              <label className="flex cursor-pointer items-start gap-2.5 rounded-md px-1 py-1 text-sm hover:bg-accent/40">
                <Checkbox
                  checked={checked.has(c.id)}
                  disabled={readOnly}
                  onCheckedChange={(v) => toggle(c.id, v === true)}
                  className="mt-0.5"
                />
                <span className={cn(checked.has(c.id) && "text-muted-foreground line-through decoration-muted-foreground/40")}>{c.title}</span>
              </label>
            </li>
          ))}
        </ul>
      )}

      <div className="relative">
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          readOnly={readOnly}
          placeholder={`What do you see on the ${entry.name}?`}
          aria-label={`${entry.name} written analysis`}
          className="min-h-20 text-sm"
        />
        <span className="pointer-events-none absolute right-2 bottom-2">
          {notesState === "saving" && <Loader2 className="size-3.5 animate-spin text-muted-foreground" />}
          {notesState === "saved" && <Check className="size-3.5 text-success" />}
        </span>
      </div>
    </section>
  );
}

const readOnlySave = async () => ({ success: true as const });

function RichBlock({ label, value }: { label: string; value: unknown }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-xs font-semibold text-muted-foreground">{label}</p>
      <RichTextEditor initialContent={value} editable={false} onSave={readOnlySave} className="[&_.ProseMirror]:min-h-0" />
    </div>
  );
}

function Refresher({ board }: { board: StrategyBoardDTO }) {
  const [open, setOpen] = useState(false);
  const m = board.management;
  const hasContent = board.frameworkSteps.length > 0 || board.entryModels.length > 0 || m != null || board.bestExamples.length > 0;
  if (!hasContent) return null;

  return (
    <div className="rounded-xl border border-border/70 bg-background/40">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm font-medium"
      >
        <BookOpen className="size-4 text-primary" />
        Strategy refresher
        <span className="text-xs font-normal text-muted-foreground">framework · entry · management · best trades</span>
        <ChevronDown className={cn("ml-auto size-4 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="space-y-5 border-t border-border/60 p-3 sm:p-4">
          {board.bestExamples.length > 0 && <BestExamples examples={board.bestExamples} />}

          {board.frameworkSteps.length > 0 && (
            <div className="space-y-2">
              <h5 className="text-xs font-semibold text-muted-foreground">Framework</h5>
              <ol className="space-y-2">
                {board.frameworkSteps.map((s, i) => (
                  <li key={s.id} className="flex gap-2.5">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-[10px] tabular-nums">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{s.title}</p>
                      {s.description != null && <RichTextEditor initialContent={s.description} editable={false} onSave={readOnlySave} className="[&_.ProseMirror]:min-h-0" />}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {board.entryModels.map((e) => (
            <div key={e.id} className="space-y-2">
              <h5 className="text-xs font-semibold text-muted-foreground">Entry model · {e.name}</h5>
              <div className="grid gap-3 sm:grid-cols-2">
                <RichBlock label="Conditions" value={e.conditions} />
                <RichBlock label="Confirmation" value={e.confirmationChecklist} />
                <RichBlock label="Invalidation" value={e.invalidation} />
                <RichBlock label="Stop placement" value={e.stopPlacement} />
                <RichBlock label="Targets" value={e.targetLogic} />
              </div>
            </div>
          ))}

          {m && (
            <div className="space-y-2">
              <h5 className="text-xs font-semibold text-muted-foreground">Trade management</h5>
              {(m.maxRiskPercent != null || m.maxDailyRiskPercent != null || m.maxTradesPerDay != null) && (
                <p className="text-xs text-muted-foreground">
                  {[
                    m.maxRiskPercent != null && `Risk per trade ≤ ${m.maxRiskPercent}%`,
                    m.maxDailyRiskPercent != null && `daily risk ≤ ${m.maxDailyRiskPercent}%`,
                    m.maxTradesPerDay != null && `max ${m.maxTradesPerDay} trade${m.maxTradesPerDay === 1 ? "" : "s"}/day`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <RichBlock label="Take profit" value={m.takeProfitPhilosophy} />
                <RichBlock label="Initial stop" value={m.initialStopPlacement} />
                <RichBlock label="Break-even" value={m.breakEvenRules} />
                <RichBlock label="Trailing" value={m.trailingStopRules} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BestExamples({ examples }: { examples: StrategyBoardDTO["bestExamples"] }) {
  const [index, setIndex] = useState(0);
  const ex = examples[Math.min(index, examples.length - 1)];
  const go = (d: number) => setIndex((i) => (i + d + examples.length) % examples.length);

  return (
    <div className="space-y-2">
      <h5 className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
        <Trophy className="size-3.5" /> Best trades with this strategy
      </h5>
      <figure className="overflow-hidden rounded-xl border border-border/60 bg-muted/30">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ex.image.url} alt={`${ex.assetSymbol} ${ex.direction.toLowerCase()} on ${formatDateKeyShort(ex.dateKey)}`} className="h-auto max-h-[70vh] w-full object-contain" />
        <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border/60 px-3 py-2 text-xs">
          <span className="font-mono font-semibold"><InstrumentLabel symbol={ex.assetSymbol} /></span>
          <span className="text-muted-foreground">{ex.direction === "LONG" ? "Long" : "Short"} · {formatDateKeyShort(ex.dateKey)}</span>
          {ex.entryModel && <span className="text-muted-foreground">{ex.entryModel}</span>}
          <span className="font-semibold text-success tabular-nums">{formatRR(ex.realizedR)}</span>
          <Link href={`/journal/${ex.dateKey}/trades/${ex.tradeId}`} className="ml-auto font-medium text-primary hover:underline">
            Open trade
          </Link>
        </figcaption>
      </figure>
      {examples.length > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Previous example" onClick={() => go(-1)}>
            <ChevronLeft />
          </Button>
          <span className="text-xs text-muted-foreground tabular-nums">
            {index + 1} / {examples.length}
          </span>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Next example" onClick={() => go(1)}>
            <ChevronRight />
          </Button>
        </div>
      )}
      <p className="text-[11px] text-muted-foreground">Your settled live trades with this strategy that have a chart, ranked by realised R.</p>
    </div>
  );
}
