"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Play, SlidersHorizontal, ScanLine } from "lucide-react";

import {
  PrivacyModeToggle,
  useDashboardPrivacy,
} from "@/components/dashboard/privacy-mode";
import {
  Commitments,
  PreparationLog,
  Moods,
  Lessons,
  Reviews,
  PracticeLink,
} from "./practice";
import type { Practice } from "@/server/services/mindset-practice";
import {
  dismissRecommendationAction,
  savePreferencesAction,
  startSessionAction,
} from "@/actions/mindset.actions";
import { useDebouncedAutosave } from "@/hooks/use-debounced-autosave";
import {
  BREATHING_PATTERNS,
  ENVIRONMENTS,
  SOUNDS,
  formatDuration,
  type MindsetPreferences,
} from "@/domain/mindset/options";
import {
  mantrasForRecommendation,
  type MindsetRecommendation,
} from "@/domain/mindset/recommendations";
import { selectSessionMantras } from "@/domain/mindset/selection";
import type { MindsetDashboard as DashboardData } from "@/server/services/mindset.service";
import { ambientAudio } from "@/components/mindset/ambient-audio";

import { MantraLibrary } from "@/components/mindset/mantra-library";
import {
  MeditationSession,
  type SessionPlan,
} from "@/components/mindset/meditation-session";
import { RecommendationCard } from "@/components/mindset/recommendation-card";
import { SessionHistory } from "@/components/mindset/session-history";
import { SessionSetup } from "@/components/mindset/session-setup";

/**
 * Mindset dashboard — the calm landing page: one primary action (Begin),
 * an optional recommendation from Edge Review, then setup, library and a
 * plain history. Starting a session happens inside the click (so audio is
 * allowed to play) and mounts the full-screen MeditationSession over the app.
 */
export function MindsetDashboard({
  data,
  practice,
}: {
  data: DashboardData;
  practice: Practice;
}) {
  const router = useRouter();
  const [prefs, setPrefs] = useState<MindsetPreferences>(data.preferences);
  const [plan, setPlan] = useState<
    (SessionPlan & { nonce: number; rec: MindsetRecommendation | null }) | null
  >(null);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const areas = ["Overview", "Prepare", "Behaviour", "Development"] as const;
  const [area, setArea] = useState<(typeof areas)[number]>("Overview");
  const workspace = useRef<HTMLDivElement>(null);
  const privacy = useDashboardPrivacy();
  function show(next: typeof area) {
    if (area === "Prepare") ambientAudio.stop();
    setArea(next);
    workspace.current?.parentElement?.scrollTo(0, 0);
  }
  const env = prefs.environment;

  // Settings persist quietly as the trader's defaults.
  const saveState = useDebouncedAutosave({
    value: prefs,
    serialize: (p) => JSON.stringify(p),
    save: (p) => savePreferencesAction(p),
    onError: (m) => toast.error(m),
  });
  const update = (patch: Partial<MindsetPreferences>) =>
    setPrefs((p) => ({ ...p, ...patch }));

  const categories = useMemo(
    () => [...new Set(data.mantras.map((m) => m.category))],
    [data.mantras],
  );
  const sessionMantras = useMemo(
    () =>
      selectSessionMantras(data.mantras, {
        mantraIds: prefs.selectedMantraIds,
        categories: prefs.selectedCategories,
      }),
    [data.mantras, prefs.selectedMantraIds, prefs.selectedCategories],
  );
  const recommendation =
    data.recommendations.find((r) => !dismissed.includes(r.key)) ?? null;
  const recMantras = recommendation
    ? mantrasForRecommendation(recommendation, data.mantras)
    : [];

  // Nothing behind the session should scroll; stray audio stops when leaving Mindset.
  useEffect(() => {
    if (!plan) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [plan]);
  useEffect(() => () => ambientAudio.stop(), []);

  function begin(rec: MindsetRecommendation | null) {
    const mantras = rec
      ? recMantras.length > 0
        ? recMantras.map((m) => ({
            id: m.id,
            text: m.text,
            category: m.category,
          }))
        : rec.fallbackMantras.map((text, i) => ({
            id: `suggested-${i}`,
            text,
            category: rec.title,
          }))
      : sessionMantras.map((m) => ({
          id: m.id,
          text: m.text,
          category: m.category,
        }));
    if (mantras.length === 0) {
      toast.error(
        "Turn on at least one mantra (or choose a different selection) to begin.",
      );
      return;
    }
    // Inside the click: browsers allow audio to start now.
    const audioStarted = prefs.audioEnabled
      ? ambientAudio.start(prefs.sound, prefs.volume / 100)
      : false;
    const durationSeconds = rec ? rec.durationSeconds : prefs.durationSeconds;
    const categoriesUsed = rec
      ? rec.categories
      : [...new Set(mantras.map((m) => m.category ?? ""))].filter(Boolean);
    const sessionId = startSessionAction({
      plannedSeconds: durationSeconds,
      environment: prefs.environment,
      sound: audioStarted ? prefs.sound : null,
      categories: categoriesUsed,
      mantraCount: mantras.length,
      recommendationKey: rec?.key ?? null,
    }).then((r) => (r.success ? r.id : null));
    setPlan({
      nonce: Date.now(),
      rec,
      title: rec ? rec.title : null,
      mantras,
      durationSeconds,
      secondsPerMantra: prefs.secondsPerMantra,
      order: prefs.order,
      repeat: prefs.repeat,
      environment: prefs.environment,
      audio: {
        enabled: audioStarted,
        sound: prefs.sound,
        volume: prefs.volume,
      },
      breathing: prefs.breathingEnabled
        ? BREATHING_PATTERNS[prefs.breathingPattern]
        : null,
      categories: categoriesUsed,
      recommendationKey: rec?.key ?? null,
      sessionId,
      seed: Math.floor(Math.random() * 2 ** 31),
    });
  }

  function dismiss(rec: MindsetRecommendation) {
    setDismissed((d) => [...d, rec.key]);
    void dismissRecommendationAction({ key: rec.key }).then(
      (r) => !r.success && toast.error(r.error),
    );
  }

  function customize(rec: MindsetRecommendation) {
    update({
      selectedMantraIds: [],
      selectedCategories: rec.categories.filter((c) => categories.includes(c)),
      durationSeconds: rec.durationSeconds,
    });
    show("Prepare");
  }

  const summary = [
    formatDuration(prefs.durationSeconds),
    ENVIRONMENTS[env].label,
    prefs.audioEnabled ? SOUNDS[prefs.sound].label : "No sound",
    prefs.breathingEnabled
      ? `${BREATHING_PATTERNS[prefs.breathingPattern].label} breathing`
      : "No breathing",
    `${sessionMantras.length} mantra${sessionMantras.length === 1 ? "" : "s"}`,
  ];

  return (
    <>
      <div ref={workspace} className="mind-work">
        <div className="mind-heading">
          <h1>
            <ScanLine />
            Mindset
          </h1>
          <nav aria-label="Mindset sections">
            {areas.map((a) => (
              <button key={a} aria-pressed={area === a} onClick={() => show(a)}>
                {a}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <PracticeLink href="/today">Today</PracticeLink>
            <PrivacyModeToggle />
          </div>
        </div>
        {(area === "Overview" || area === "Prepare") && (
          <div className="mind-lead">
            <div className="mind-hero">
              <svg aria-hidden viewBox="0 0 440 260" fill="none">
                {Array.from({ length: 36 }, (_, i) => (
                  <ellipse
                    key={i}
                    cx={231 + i * 2}
                    cy={130}
                    rx={109 - i}
                    ry={41 + i * 1.6}
                    transform={`rotate(${i * 4 - 50} ${231 + i * 2} 130)`}
                    stroke={i === 13 ? "#d4ff24" : "#87bcff"}
                    strokeOpacity={i === 13 ? 0.9 : 0.24 + i / 120}
                  />
                ))}
              </svg>
              <small>Pre-trade session · {summary[0]}</small>
              <h2>
                {area === "Overview" ? "Prepare to trade" : "Session plan"}
              </h2>
              <p>{summary.slice(1).join(" · ")}</p>
              <div className="flex flex-wrap gap-2 items-center">
                <button className="mind-start" onClick={() => begin(null)}>
                  <Play size={16} />
                  Begin session
                </button>
                {area === "Overview" ? (
                  <button onClick={() => show("Prepare")}>
                    <SlidersHorizontal size={15} />
                    Adjust
                  </button>
                ) : (
                  <span role="status">
                    {
                      {
                        idle: "Autosave on",
                        saving: "Saving…",
                        saved: "Settings saved",
                        error: "Save failed",
                      }[saveState]
                    }
                  </span>
                )}
              </div>
            </div>
            <PreparationLog sessions={data.sessions} />
          </div>
        )}
        {privacy && area !== "Prepare" && (
          <div className="mind-card">
            Privacy mode hides your review details. Use the eye icon to reveal
            them.
          </div>
        )}
        {area === "Overview" && !privacy && (
          <>
            {recommendation && (
              <RecommendationCard
                env={env}
                rec={recommendation}
                mantraCount={
                  recMantras.length > 0
                    ? recMantras.length
                    : recommendation.fallbackMantras.length
                }
                usesFallback={recMantras.length === 0}
                onStart={() => begin(recommendation)}
                onCustomize={() => customize(recommendation)}
                onDismiss={() => dismiss(recommendation)}
              />
            )}

            <div className="mind-grid">
              <Commitments practice={practice} />
              <Moods practice={practice} compact />
              <Lessons practice={practice} />
            </div>
          </>
        )}
        {area === "Prepare" && (
          <>
            <SessionSetup
              prefs={prefs}
              onChange={update}
              mantraCount={sessionMantras.length}
              categories={categories}
            />
            <div className="flex justify-between flex-wrap items-center gap-3">
              <button className="mind-link" onClick={() => show("Development")}>
                Manage mantras →
              </button>
              <button className="mind-start" onClick={() => begin(null)}>
                <Play size={16} />
                Begin session
              </button>
            </div>
          </>
        )}
        {area === "Behaviour" && !privacy && (
          <div className="mind-pair">
            <Moods practice={practice} />
            <Reviews practice={practice} />
          </div>
        )}
        <div hidden={area !== "Development" || privacy} className="space-y-4">
          <div className="mind-pair">
            <Lessons practice={practice} />
            <div className="mind-card">
              <small>Practice</small>
              <h2>Development plan</h2>
              <PracticeLink href="/goals">Track goals</PracticeLink>{" "}
              <PracticeLink href="/discipline">Review discipline</PracticeLink>
            </div>
          </div>
          <SessionHistory env={env} sessions={data.sessions} />
          <MantraLibrary
            env={env}
            mantras={data.mantras}
            selectedIds={prefs.selectedMantraIds}
            onSelectedIdsChange={(ids) => update({ selectedMantraIds: ids })}
          />
        </div>
      </div>

      {plan && (
        <MeditationSession
          key={plan.nonce}
          plan={plan}
          onReturn={() => {
            setPlan(null);
            router.refresh();
          }}
          onRepeat={() => begin(plan.rec)}
          onFinish={() => {
            setPlan(null);
            router.push("/today");
          }}
        />
      )}
    </>
  );
}
