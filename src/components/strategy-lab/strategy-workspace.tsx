"use client";

import { ScenarioPractice } from "./scenario-practice";
import { useIsMobile } from "@/hooks/use-mobile";
import { describeRequirements } from "@/domain/strategies/requirements";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Boxes,
  CalendarClock,
  ChevronLeft,
  ClipboardCheck,
  Clock,
  Crosshair,
  GitCommitVertical,
  Layers,
  LineChart,
  ListOrdered,
  Settings2,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";

import { tiptapToPlainText } from "@/lib/tiptap-text";
import { Library, PlanSummary } from "./scenario-plan";
import { effectiveRiskLimit, scenarioFitsTrade } from "@/domain/strategies/scenario-playbook";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { SetupComparison } from "./setup-comparison";
import { PanelLeft, PanelRight, BookOpen } from "lucide-react";
import "./studio.css";
import { StrategyStatusBadge } from "@/components/strategy-lab/strategy-status-badge";
import { StrategySettingsForm, type StrategySettingsState } from "@/components/strategy-lab/strategy-settings-form";
import { ArsenalSection } from "@/components/strategy-lab/arsenal-section";
import { FrameworkSection } from "@/components/strategy-lab/framework-section";
import { TimeframesSection } from "@/components/strategy-lab/timeframes-section";
import { EntryModelsSection } from "@/components/strategy-lab/entry-models-section";
import { ImageAttachments } from "@/components/media/image-attachments";
import { TradeManagementSection } from "@/components/strategy-lab/trade-management-section";
import { StrategyPerformanceSection } from "@/components/strategy-lab/strategy-performance-section";
import { StrategyVersionsSection } from "@/components/strategy-lab/strategy-versions-section";
import {
  StrategyChecklistSection,
  type StrategyChecklistItemDTO,
} from "@/components/strategy-lab/sot/strategy-checklist-section";
import { StrategySessionsSection, type StrategySessionDTO } from "@/components/strategy-lab/sot/strategy-sessions-section";
import { SetupTypesSection } from "@/components/strategy-lab/setup-types-section";
import { useDebouncedAutosave } from "@/hooks/use-debounced-autosave";
import { updateStrategySettings } from "@/actions/strategies.actions";
import type { StrategyPerformanceSummary } from "@/domain/performance/strategy-performance";
import type { ExpectancyStats } from "@/domain/performance/expectancy";
import type {
  ArsenalConceptDTO,
  EntryModelDTO,
  FrameworkStepDTO,
  StrategyDTO,
  StrategySetupTypeDTO,
  StrategyVersionDTO,
  TimeframeDTO,
  TradeManagementDTO,
} from "@/types/strategies";

// The same editors stay available from the assembled plan.
const groups = [
  { value: "playbook", label: "Overview", icon: BookOpen },
  { value: "settings", label: "Trading profile", icon: Settings2 },
  { value: "framework", label: "Framework", icon: ListOrdered },
  { value: "timeframes", label: "Timeframes", icon: Clock },
  { value: "sessions", label: "Sessions", icon: CalendarClock },
  { value: "arsenal", label: "Technical concepts", icon: Boxes },
  { value: "setup-types", label: "Setup models", icon: Layers },
  { value: "confluences", label: "Confluences", icon: Sparkles },
  { value: "entry-models", label: "Entry Models", icon: Crosshair },
  { value: "execution", label: "Execution", icon: ClipboardCheck },
  { value: "trade-management", label: "Trade Management", icon: SlidersHorizontal },
  { value: "performance", label: "Performance", icon: LineChart },
  { value: "versions", label: "Version history", icon: GitCommitVertical },
];
export function StrategyWorkspace({
  celebrate,
  initialSection,
  strategy,
  arsenalConcepts,
  frameworkSteps,
  timeframes,
  entryModels,
  tradeManagement,
  performance,
  breakdown,
  liveExpectancy,
  versions,
  sessions,
  confluences,
  execution,
  setupTypes,
}: {
  celebrate: boolean;
  initialSection?: string;
  strategy: StrategyDTO;
  arsenalConcepts: ArsenalConceptDTO[];
  frameworkSteps: FrameworkStepDTO[];
  timeframes: TimeframeDTO[];
  entryModels: EntryModelDTO[];
  tradeManagement: TradeManagementDTO;
  performance: StrategyPerformanceSummary;
  breakdown: {
    label: string;
    trades: number;
    total: number;
    wins: number | null;
    adherence: number | null;
    expectancy: number | null;
  }[];
  liveExpectancy: ExpectancyStats;
  versions: StrategyVersionDTO[];
  sessions: StrategySessionDTO[];
  confluences: StrategyChecklistItemDTO[];
  execution: StrategyChecklistItemDTO[];
  setupTypes: StrategySetupTypeDTO[];
}) {
  const [tab, setTab] = useState(groups.find((g) => g.value === initialSection)?.value ?? "playbook");
  const [compact, collapse] = useState(false),
    [infoChoice, toggleInfo] = useState<boolean | null>(null);
  const mobile = useIsMobile();
  const showInfo = infoChoice ?? !mobile;
  const [direction, setDirection] = useState<"LONG" | "SHORT">("LONG");
  const [scenarioId, selectScenario] = useState("");
  const choices = setupTypes.flatMap((t) =>
    t.scenarios.filter((s) => scenarioFitsTrade(s.direction, direction)).map((s) => ({ s, label: t.name + " / " + s.name })),
  );
  const chosen = choices.find((o) => o.s.id === scenarioId)?.s;
  const enabled = [...confluences, ...execution].filter((c) => c.enabled);
  const checks = chosen
    ? chosen.conditions
        .filter((c) => enabled.some((e) => e.id === c.checklistItemId))
        .map((c) => ({ ...c, weight: c.effectiveWeight, mandatory: c.effectiveMandatory }))
    : enabled.map((c) => ({ ...c, kind: execution.includes(c) ? "EXECUTION" : "CONFLUENCE" }));
  const eligible = checks.filter(
    (c) => c.directionApplicability === "BOTH" || c.directionApplicability === (direction === "LONG" ? "BULLISH" : "BEARISH"),
  );
  const descriptions = chosen?.context.requirements
    ? (kind: "CONFLUENCE" | "EXECUTION") =>
        describeRequirements(
          chosen.context.requirements ?? [],
          chosen.conditions
            .filter(
              (c) =>
                enabled.some((e) => e.id === c.checklistItemId) &&
                [direction === "LONG" ? "BULLISH" : "BEARISH", "BOTH"].includes(c.directionApplicability),
            )
            .map((c) => ({ ...c, mandatory: c.effectiveMandatory, weight: c.effectiveWeight })),
          kind,
        )
    : null;
  const tm = tradeManagement;
  const limit = effectiveRiskLimit(tm.maxRiskPercent, chosen?.executionPlan.maxRiskPercent);
  const time = (n: number | null) =>
    n == null ? "" : String(Math.floor(n / 60)).padStart(2, "0") + ":" + String(n % 60).padStart(2, "0");
  const [settings, setSettings] = useState<StrategySettingsState>({
    name: strategy.name,
    description: strategy.description ?? "",
    applicableAssets: strategy.applicableAssets,
    status: strategy.status,
  });

  const saveState = useDebouncedAutosave<StrategySettingsState>({
    value: settings,
    serialize: (v) => JSON.stringify([v.name.trim(), v.description.trim(), v.applicableAssets, v.status]),
    save: async (v) => {
      // Never persist an empty name; the form shows the inline reason.
      if (v.name.trim().length === 0) return { success: false, error: "" };
      return updateStrategySettings(strategy.id, {
        name: v.name,
        description: v.description,
        applicableAssets: v.applicableAssets,
        status: v.status,
      });
    },
    onError: (message) => {
      if (message) toast.error(message);
    },
  });

  return (
    <div className="dark lab-studio">
      <header className="lab-heading">
        <div className="min-w-0">
          <Link href="/strategy-lab" className="lab-link mb-2">
            <ChevronLeft size={14} />
            Strategy Lab
          </Link>
          <h1>{settings.name || "Untitled strategy"}</h1>
        </div>
        <div className="flex gap-3 items-center">
          <StrategyStatusBadge status={settings.status} />
          <span className="font-mono text-xs">v{strategy.version}</span>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Strategy properties"
            aria-expanded={showInfo}
            onClick={() => toggleInfo(!showInfo)}
          >
            <PanelRight />
          </Button>
        </div>
      </header>
      <div className="lab-desk" data-compact={compact} data-info={showInfo}>
        <nav className="lab-rail" aria-label="Strategy workspace">
          <button
            className="lab-collapse"
            aria-label="Toggle navigation"
            aria-expanded={!compact}
            onClick={() => collapse(!compact)}
          >
            <PanelLeft size={16} />
            <span>Sections</span>
          </button>
          {groups.map((g) => (
            <button
              key={g.value}
              aria-label={g.label}
              title={g.label}
              aria-pressed={tab === g.value}
              onClick={() => setTab(g.value)}
            >
              <g.icon size={16} />
              <span>{g.label}</span>
            </button>
          ))}
        </nav>
        <div className="lab-center">
          <div className="lab-kicker mb-4">{groups.find((g) => g.value === tab)?.label}</div>
          <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
            {tab === "playbook" && (
              <div className="space-y-4 text-sm">
                <section className="glass space-y-4 rounded-2xl p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold">Trading plan · v{strategy.version}</h2>
                    <Button variant="outline" size="sm" onClick={() => setTab("setup-types")}>
                      {setupTypes.length ? "Edit setups" : "Create first setup"}
                    </Button>
                  </div>
                  {settings.description && <p className="whitespace-pre-wrap text-muted-foreground">{settings.description}</p>}
                  <div className="flex flex-wrap gap-3">
                    <select
                      aria-label="Trade direction"
                      className="rounded-lg border bg-background p-2"
                      value={direction}
                      onChange={(e) => {
                        setDirection(e.target.value === "LONG" ? "LONG" : "SHORT");
                        selectScenario("");
                      }}
                    >
                      <option value="LONG">Long</option>
                      <option value="SHORT">Short</option>
                    </select>
                    <select
                      className="min-w-0 flex-1 rounded-lg border bg-background p-2"
                      aria-label="Trading scenario"
                      value={chosen?.id ?? ""}
                      onChange={(e) => selectScenario(e.target.value)}
                    >
                      <option value="">Strategy-wide plan</option>
                      {choices.map((o) => (
                        <option key={o.s.id} value={o.s.id}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p>
                    {settings.applicableAssets.join(" · ") || "No instrument preferences"} ·{" "}
                    {sessions
                      .filter((s) => s.enabled)
                      .map((s) => s.name + " " + time(s.startMinutes) + "–" + time(s.endMinutes))
                      .join(" / ") || "No timed sessions"}
                  </p>
                  {chosen && (
                    <>
                      <p>{chosen.description}</p>
                      <ScenarioPractice key={direction + chosen.id} direction={direction} scenario={chosen} />
                      <PlanSummary plan={{ ...chosen, executionPlan: { ...chosen.executionPlan, maxRiskPercent: limit } }} />
                    </>
                  )}
                </section>
                <div className="lab-pair">
                  {[
                    {
                      empty: "Outline your analysis steps and timeframe checkpoints.",
                      title: "01   Analyse the market",
                      target: "framework",
                      items: [
                        ...frameworkSteps.map((s, i) => i + 1 + ". " + s.title),
                        ...timeframes.map((t) =>
                          [t.name, t.roleLabel || t.role, ...t.checkpoints.map((c) => c.title)].filter(Boolean).join(" · "),
                        ),
                      ],
                    },
                    {
                      empty: "Choose the evidence that qualifies this setup.",
                      title: "02   Qualify the setup",
                      target: chosen ? "setup-types" : "confluences",
                      items: descriptions
                        ? descriptions("CONFLUENCE")
                        : eligible
                            .filter((c) => c.kind === "CONFLUENCE")
                            .map(
                              (c) => c.name + " · " + (c.mandatory ? "Required" : "Optional") + " · " + (c.weight ?? 0) + " pts",
                            ),
                    },
                    {
                      empty: "Define an entry model and its confirmation rules.",
                      title: "03   Confirm entry",
                      target: "entry-models",
                      items: [
                        ...(chosen?.context.entryModels?.length
                          ? chosen.context.entryModels
                          : entryModels.map((m) => m.name)
                        ).map((n) => "Model · " + n),
                        ...(descriptions?.("EXECUTION") ??
                          eligible
                            .filter((c) => c.kind === "EXECUTION")
                            .map((c) => c.name + " · " + (c.mandatory ? "Required" : "Optional"))),
                      ],
                    },
                    {
                      empty: "Set risk limits, stops and profit targets.",
                      title: "04   Manage risk & exits",
                      target: "trade-management",
                      items: [
                        limit != null ? "Per trade · " + limit + "%" : "",
                        tm.maxDailyRiskPercent != null ? "Daily risk · " + tm.maxDailyRiskPercent + "%" : "",
                        tm.maxTradesPerDay != null ? "Trades per day · " + tm.maxTradesPerDay : "",
                        tm.maxHoldingTime,
                        ...[
                          ["Stop", tm.initialStopPlacement],
                          ["Target", tm.takeProfitPhilosophy],
                          ["Break-even", tm.breakEvenRules],
                          ["Trail", tm.trailingStopRules],
                          ["Scale in", tm.scalingInRules],
                          ["Scale out", tm.scalingOutRules],
                        ].map(([k, v]) => (tiptapToPlainText(v) ? k + " · " + tiptapToPlainText(v) : "")),
                        ...tm.customRules.map((r) => r.text),
                        ...tm.partialTakeProfits.map((p) =>
                          [p.trigger, p.percentToClose != null ? p.percentToClose + "%" : ""].filter(Boolean).join(" · "),
                        ),
                      ].filter(Boolean),
                    },
                  ].map((g) => (
                    <section key={g.title} className="glass rounded-2xl p-5">
                      <div className="mb-3 flex items-center justify-between">
                        <h3 className="font-semibold">{g.title}</h3>
                        <button className="lab-link" onClick={() => setTab(g.target)}>
                          Edit
                        </button>
                      </div>
                      {g.items.length ? (
                        <ul className="divide-y">
                          {g.items.map((item, i) => (
                            <li key={i} className="py-2">
                              {item}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-muted-foreground">{g.empty}</p>
                      )}
                    </section>
                  ))}
                </div>
                <section className="glass space-y-3 rounded-2xl p-5">
                  <h3 className="font-semibold">Entry model reference</h3>
                  {entryModels
                    .filter((m) => !chosen?.context.entryModels?.length || chosen.context.entryModels.includes(m.name))
                    .map((m) => (
                      <details key={m.id} className="rounded-lg border p-3">
                        <summary className="cursor-pointer">{m.name}</summary>
                        {[
                          ["Conditions", m.conditions],
                          ["Confirmation", m.confirmationChecklist],
                          ["Invalidation", m.invalidation],
                          ["Stop", m.stopPlacement],
                          ["Target", m.targetLogic],
                        ].map(
                          ([k, v]) =>
                            tiptapToPlainText(v) && (
                              <p className="mt-2" key={String(k)}>
                                <strong>{String(k)} · </strong>
                                {tiptapToPlainText(v, 2000)}
                              </p>
                            ),
                        )}
                      </details>
                    ))}
                  <button className="text-primary" onClick={() => setTab("entry-models")}>
                    Manage entry models
                  </button>
                </section>
                <p className="text-xs text-muted-foreground">
                  Setup quality measures confirmed weight. Required checks determine compliance. Manual instructions need your
                  review.
                </p>
              </div>
            )}
            <TabsContent value="settings" className="mt-4 space-y-4">
              <StrategySettingsForm value={settings} onChange={setSettings} saveState={saveState} />
              <div className="glass space-y-2 rounded-2xl p-4">
                <h3 className="text-[15px] font-semibold text-foreground">Documentation images</h3>
                <p className="text-xs text-muted-foreground/60">
                  Screenshots and diagrams that document this strategy — models, examples, references.
                </p>
                <ImageAttachments ownerType="STRATEGY" ownerId={strategy.id} max={12} />
              </div>
            </TabsContent>

            <TabsContent value="performance" className="mt-4">
              <StrategyPerformanceSection performance={performance} />
              {breakdown.length > 0 && (
                <section className="glass mt-4 overflow-auto rounded-xl p-4">
                  <h3 className="font-semibold">Results by recorded plan</h3>
                  <p className="my-2 text-xs text-muted-foreground">
                    Grouped by revision, setup, scenario, entry model and session. Small samples may be unreliable.
                  </p>
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr>
                        {["Plan", "Trades", "Realised", "Win rate", "Expectancy", "Adherence"].map((h) => (
                          <th key={h} className="p-2">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {breakdown.map((b) => (
                        <tr key={b.label} className="border-t">
                          {[
                            b.label,
                            b.trades,
                            b.total.toFixed(2) + "R",
                            b.wins == null ? "—" : b.wins.toFixed(1) + "%",
                            b.expectancy == null ? "—" : b.expectancy.toFixed(2) + "R",
                            b.adherence == null ? "—" : b.adherence.toFixed(1) + "%",
                          ].map((v, i) => (
                            <td key={i} className="p-2">
                              {v}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              )}
            </TabsContent>

            <TabsContent value="versions" className="mt-4">
              <StrategyVersionsSection
                celebrate={celebrate}
                strategyId={strategy.id}
                currentVersion={strategy.version}
                initialVersions={versions}
              />
            </TabsContent>

            <TabsContent value="arsenal" className="mt-4">
              <ArsenalSection strategyId={strategy.id} initialConcepts={arsenalConcepts} />
            </TabsContent>

            <TabsContent value="framework" className="mt-4">
              <FrameworkSection strategyId={strategy.id} initialSteps={frameworkSteps} />
            </TabsContent>

            <TabsContent value="timeframes" className="mt-4">
              <TimeframesSection strategyId={strategy.id} initialTimeframes={timeframes} />
            </TabsContent>

            <TabsContent value="entry-models" className="mt-4">
              <EntryModelsSection strategyId={strategy.id} initialModels={entryModels} />
            </TabsContent>

            <TabsContent value="trade-management" className="mt-4">
              <TradeManagementSection
                strategyId={strategy.id}
                tradeManagement={tradeManagement}
                liveExpectancy={liveExpectancy}
              />
            </TabsContent>

            <TabsContent value="sessions" className="mt-4">
              <StrategySessionsSection strategyId={strategy.id} initialSessions={sessions} />
            </TabsContent>
            <TabsContent value="confluences" className="mt-4">
              <StrategyChecklistSection strategyId={strategy.id} kind="CONFLUENCE" initialItems={confluences} />
            </TabsContent>
            <TabsContent value="execution" className="mt-4">
              <StrategyChecklistSection strategyId={strategy.id} kind="EXECUTION" initialItems={execution} />
            </TabsContent>
            <TabsContent value="setup-types" className="mt-4">
              <SetupComparison types={setupTypes} />
              <Library.Provider
                value={{ entryModels: entryModels.map((m) => m.name), concepts: arsenalConcepts.map((c) => c.name) }}
              >
                <SetupTypesSection
                  strategyId={strategy.id}
                  initialSetupTypes={setupTypes}
                  availableConditions={[...confluences, ...execution]}
                />
              </Library.Provider>
            </TabsContent>
          </Tabs>
        </div>
        {showInfo && (
          <aside className="lab-sheet lab-properties">
            <div className="lab-kicker">Strategy properties</div>
            <dl>
              {Object.entries({
                Markets: settings.applicableAssets.join(" · "),
                Timeframes: timeframes.map((t) => t.name).join(" → "),
                "Setup models": setupTypes.length,
                Updated: strategy.updatedAt.slice(0, 10),
                "Risk ceiling": limit != null ? limit + "%" : null,
                Trades: performance.totalTrades,
                "Win rate": performance.winRate == null ? null : performance.winRate.toFixed(1) + "%",
                "Average R": performance.averageRR == null ? null : performance.averageRR.toFixed(2) + "R",
              }).map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v || v === 0 ? v : "—"}</dd>
                </div>
              ))}
            </dl>
            <button className="lab-row" onClick={() => setTab("settings")}>
              Edit profile
              <Settings2 size={15} />
            </button>
            <button className="lab-row" onClick={() => setTab("versions")}>
              Version history
              <GitCommitVertical size={15} />
            </button>
            {versions[0]?.note && <p className="mt-3 text-xs text-muted-foreground">{versions[0].note}</p>}
          </aside>
        )}
      </div>
    </div>
  );
}
