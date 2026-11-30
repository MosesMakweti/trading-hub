# Journal · Today · Strategy Lab — Phase 1 impact assessment

Status: **All phases complete** (see §6–9 for outcomes and deviations) (inspection, 30 Nov 2026, base `71ea5e4`). This document reconciles the
redesign brief with the actual codebase before any change. It is the reference for Phases 2–7.

## 1. What already exists (and must be extended, not duplicated)

| Brief asks for | Already in the codebase | Gap |
|---|---|---|
| Strategy timeframes | `StrategyTimeframe` (name, sortOrder, soft delete) with full CRUD in Strategy Lab → Timeframes | No **role/category** (HTF/MTF/LTF/custom label) |
| Strategy checkpoints per timeframe | `StrategyCheckpoint` (title, rich-text description/notes, sortOrder) under each timeframe, CRUD + reorder in Strategy Lab | None for authoring; **Today does not consume them** |
| Strategy framework / entry model / management | `StrategyFrameworkStep`, `StrategyEntryModel` (conditions, confirmations, invalidation, stop placement, target logic), `StrategyTradeManagement` (+ partial TPs, custom rules) | Not surfaced in Today as a refresher |
| Strategy snapshots | `StrategyVersion` + trade-level frozen `strategyExecutionSnapshot` | Daily analysis has no snapshot of checkpoints |
| Daily per-asset analysis | `DailyAssetAnalysis` (asset, `activeStrategyId`, HTF/session/fundamental bias, `finalBias`, notes, key levels, fundamental notes, directional evidence) | No per-timeframe structure (checkpoint states + written analysis) |
| Chart screenshots per timeframe | `MediaAttachment` with `ownerType DAILY_ASSET_ANALYSIS`, `category CHART`, `timeframe` (free text); shown as small attachments in `today-assets-section.tsx` | Small thumbnails; timeframe not bound to strategy timeframes |
| Daily limits | `TradingDay.riskBudgetPercent`, `maxTradesPerDay`; suggestions from `StrategyTradeManagement` via `today-rules.service`; enforced server-side in `limit-state` + `recordFirstEntry` | No "max daily loss" field distinct from the daily risk budget (the budget *is* the cap) |
| Fundamentals | `TradingDay.newsNotes`, `dailyFundamentalOutlook`, `newsAcknowledged`; per-asset `fundamentalNotes`, `fundamentalBias` | No live economic calendar / news integration exists — manual only |
| Daily outlook / bias | Per-asset `finalBias` (+ evidence); day-level `bias`, `conviction` | Not presented as the plan's conclusion |
| Instruments | `domain/trade-plan/instrument-catalog.ts`, strategy `applicableAssets` | — |
| Best trade examples | **No explicit "best example" flag** on trades | Must be derived (see §4.3) |
| Journal day colours | `domain/performance/rr.ts#calendarColorForPercent` (dashboard, by Performance-Account **%**) and `deriveDayResultState` (Journal, by realised **R**) | Two conventions; breakeven shown as no-trade grey; no intensity normalisation |
| Trade Idea annotation plan | `TradePlanScreenshot` + `TradePlanAnnotation` + recognition (`trade-plan.service`, `trade-plan.actions`), used by Today Trade Idea, the Journal trade workspace, `/api/v1/media/*/recognize-trade-plan` and the **TradingView extension** | Removal must be UI-scoped to Today; API/extension/historical rows stay |

## 2. Today architecture findings carried into Phase 2 (verified)

1. **Client-supplied date on record-scoped actions** — 19 actions take `(dateKey, tradeId)`; archive,
   readiness and limits are checked against the browser's date (`recordFirstEntry` included).
2. **Double render per mutation** — `revalidatePath('/today')` in actions + `router.refresh()` in 8 components.
3. **Loader waterfall** — 7 sequential awaits after the first `Promise.all` in `trading-workspace.service.ts`.
4. **Writes during GET** — archive past days, ensure day + routine, finalise preparation.
5. **Raw error messages to the browser** — `fail()` in `today-v3.actions.ts` returns `error.message`.
6. **V2-only payload** — `stepStatuses`, `dailyAnalytics`, `linkableTrades` computed for V3.
7. **Large components** — review-stage 698, close-phase 573, idea-form 466, todays-rules 453 lines.

## 3. Schema changes (all additive, nullable, backwards-compatible)

| Change | Phase | Migration risk |
|---|---|---|
| `StrategyTimeframe.role String?` (`HTF` \| `MTF` \| `LTF` \| `CUSTOM`) + `roleLabel String?` | 3 | None: null = "uncategorised"; existing strategies keep working; UI offers role assignment |
| `DailyAssetAnalysis.timeframeAnalysis Json?` — frozen snapshot per strategy timeframe: `{ strategyId, strategyVersion, capturedAt, timeframes: [{ timeframeId, name, role, roleLabel, checkpoints: [{ id, title }], checked: string[], notes: Tiptap }] }` | 4 | None: null = no structured analysis. The snapshot **is** the version-integrity mechanism (editing the strategy later never changes a saved day) |
| No new tables for screenshots — reuse `MediaAttachment(DAILY_ASSET_ANALYSIS, CHART, timeframe)`; bind by `timeframe = <timeframe id>` for strategy timeframes | 4 | Free-text timeframes on existing attachments remain valid and are shown under "Other charts" |
| Review simplification: **no column drops**. Fields stay readable for history/analytics; the UI stops asking redundant questions | 5 | None |

No change to Trade, TradePlanVersion, PerformanceRiskSnapshot, ledgers or analytics definitions.

## 4. Design decisions

### 4.1 Trading-day integrity (Phase 2)
Record-scoped actions derive the date from the **stored trade's `tradeDate`** (server-side helper),
and reject a request whose supplied date disagrees. Guards (archive, readiness, limits) then run on the
trade's own day. Regression tests: mismatched date is rejected; matched date still works.

### 4.2 Ensure-day lifecycle (Phase 2, guarded)
Split `loadTradingWorkspace` into an idempotent `ensureTradingDay(userId, dateKey)` (archive rollover +
upsert day + routine) and a read-only loader. Both run in the same request, ensure first, so the page
can never load without its day; the existing unique index + routine race protection stay. Writes no
longer repeat per extra render because the double refresh (finding 2) is removed. Preparation
finalisation stays lazy but is already idempotent and failure-tolerant.

### 4.3 Best trade examples (Phase 4)
No explicit flag exists. Derived, never fabricated: the strategy's **settled, executed LIVE trades
with a screenshot**, ranked by realised R (ties: most recent), top 5. Captions come from the trade
(asset, direction, date, R, entry model). Adding an explicit "best example" flag is recommended as a
follow-up if the trader wants manual curation.

### 4.4 Journal performance (Phase 6)
One domain module, `domain/performance/day-performance.ts`:
- **Classification** on the day's **net realised P&L** of settled executed trades:
  `PROFIT` (> +ε), `LOSS` (< −ε), `BREAKEVEN` (|P&L| ≤ ε with ≥ 1 settled trade), `PENDING`
  (executed trades but none settled — never shown as breakeven), `NONE` (no executed trades).
  ε = half a reporting-currency unit (values that display as $0).
- **Intensity** for the main Journal: magnitude normalised against the trader's own history with a
  robust scale — the 90th percentile of |P&L| across profit and loss days (one scale for both signs),
  clamped to 1, mapped to three steps (light / medium / deep). Falls back to the single-day magnitude
  when history is too short.
- Both Dashboard and Journal read `listDailyPerformanceSummaries` (the Journal's existing per-day
  aggregation), so the two surfaces cannot disagree.

### 4.5 Trade Idea annotation plan (Phase 5)
Remove the annotation/recognition UI from **Today → Trade Idea only**. Keep `TradePlanScreenshot`,
annotations, recognition services, `/api/v1` routes and the extension (they are live dependencies),
and keep Journal display of historical annotated plans. Before/after screenshots move to full-width,
aspect-preserving viewers with enlarge, replace and remove.

### 4.6 Review simplification (Phase 5)
Audit each review field's readers (Analytics, Journal, Edge Review, AI analyst, discipline adherence)
before changing the UI; regroup into Execution quality · Decision quality · Outcome (auto) · Lessons;
derived facts are displayed, not asked.

## 5. Phase plan and order

1. **Phase 2** — integrity fixes (independently testable).
2. **Phase 6** — Journal/Dashboard classification (self-contained, no schema change).
3. **Phase 3** — timeframe roles (one additive migration).
4. **Phase 4** — Plan analysis board (one additive migration).
5. **Phase 5** — Trade Idea images + review simplification.
6. **Phase 7** — cleanup, docs (`TODAY_V3.md`, `STRATEGY_LAB.md`), QA.

V2 (`TODAY_V3=off`, Backtesting/Replay) is not removed: the rollback period is not confirmed over.

## 6. Phase 2 outcome

| # | Finding | Result |
|---|---|---|
| 1 | Client-supplied date | **Fixed.** `tradeDayGuard` in 24 record-scoped actions (today-v3 5, trade-plan 9, trade-review-v3 4, trade-review 3, trades 3); journal trade/edit pages redirect to the trade's own date. Tests: `src/actions/trade-day-guard.actions.test.ts` (mismatch rejected with nothing written; `recordEntryAction` / review action still work on the right day). Side effect: another user's trade id now gets a clean "Trade not found." result instead of a thrown error (`backtest-session.test.ts` updated). |
| 2 | Double render | **Fixed.** 10 `router.refresh()` calls removed; `setReviewLifecycleStatusAction` and `setTradeBehaviourLabelsAction` now revalidate `/today` themselves. The Preparation cutoff refresh stays (time-based, no action). |
| 3 | Loader waterfall | **Fixed.** Two `Promise.all` groups after ensure-day (was 1 + 7 sequential awaits). Preparation runs in group 2 so it never finalizes before the day's routine exists. |
| 4 | Writes during GET | **Not split (not justified).** The day must exist before Today can render, so ensure-day stays first in the same request; the harm was repetition per extra render, removed by #2. Archive / upsert / routine stay idempotent and race-safe. |
| 5 | Raw error messages | **Fixed** for Today actions (today-v3, trade-review(-v3), close-day, behaviour-labels, daily-asset-analysis) via `server/action-errors.ts#safeActionMessage`; Strategy Lab now shares its Prisma check. Other modules keep their own helpers (out of scope). |
| 6 | V2-only payload | **Fixed.** `shell: "V3"` omits `stepStatuses` / `dailyAnalytics` and skips `getDailyAnalytics`. `linkableTrades` stays — V3's Trade phase uses it. V2 untouched. |
| 7 | Large components | **Deferred to Phase 5**, which rewrites the Trade Idea and Review surfaces (`idea-form`, `review-stage`); `close-phase` / `todays-rules` reviewed with Phase 4/7. |

## 7. Phase 6 outcome

**Complete.** `domain/performance/day-performance.ts` (`classifyDay`, `classifyDays`,
percentile `intensityScale` / `intensityStep`) is the one rule for both calendars.
`listDailyPerformanceSummaries` gained additive `settledCount`, `settledPnl` (null when a
settled trade has no Performance P&L — Backtesting) and `settledR`; existing fields are unchanged.
Dashboard mini calendar now reads that summary (flat colours + legend) instead of
`listDailyPnl` %, which still feeds the hero/period totals. Journal month and year views use
intensity steps; new token `--viz-breakeven` (light/dark). `calendarColorForPercent` removed
(no callers). Also fixed: the day-cell fill was being overwritten by react-day-picker's `style`
prop (pre-existing), and amounts no longer overflow the month grid at 390px (hidden below `sm`).

Deviation from §4.4: classification falls back to settled **R** when P&L is unavailable, because
Backtesting settles from prices and has no money. The week column keeps its R-total gradient.
Tests: `day-performance.test.ts` (classification, ε edges, mixed days, percentile, outliers) and
`backtest-journal-analytics.test.ts` (real DB: R basis in a run, P&L basis LIVE). Verified in
browser on seeded local data: dark + light, 1440 + 390, no console errors.

## 8. Phases 3–5 outcome

**Phase 3 — complete.** `StrategyTimeframe.role` / `roleLabel` (additive migration), picker on each
timeframe card, carried through snapshots / restore / duplicate. Checkpoint CRUD + reorder already
existed and is unchanged. Tests: `timeframe-role.test.ts`. Not done: the version diff does not yet list
category changes (it diffs timeframes by name only).

**Phase 4 — complete, with deviations.** Strategy board per asset (refresher, best trades, timeframe
workspaces with charts / checkpoints / written analysis), frozen snapshot in
`DailyAssetAnalysis.timeframeAnalysis` (additive migration), explicit resync, row-locked saves,
analysis-day guard. Deviations from §3/§4: (1) charts bind to a timeframe by its **name**, not its id, so
the existing gallery's badges stay readable and older "Daily" charts appear in the Daily workspace;
two strategy timeframes with the same name would share charts. (2) Written analysis is plain text, not
Tiptap. (3) Asset selection, daily limits, fundamentals and the daily outlook reuse the existing Plan
controls (markets list, Today's Rules, per-asset fundamental bias / notes, Final Bias) rather than new
ones. A real chart **upload** could not be exercised locally (no media storage credentials in the cloud
container); display, persistence and tagging were verified with a seeded record, and uploads go through
the unchanged `/api/media/upload` route. Tests: `timeframe-analysis.test.ts`,
`strategy-board.service.test.ts` (freeze, resync, concurrency, wrong day, ownership, best examples
LIVE-only and chart-only).

**Phase 5 — complete.** Today plan stage is levels-only; annotation / recognition remain for the Journal,
API and extension (dependency chain checked: `trade-plan.service`, `trade-plan.actions`,
`/api/v1/media/*/recognize-trade-plan`, `/api/v1/trades`, `extensions/tradingview`). Before / after charts
full width. Review regrouped into Outcome / Execution quality / Decision quality / Lessons with no field
removed; `review-stage.tsx` split (698 → 528 lines).

## 9. Remaining large components (Phase 2 finding 7)

`review-stage` was split in Phase 5. `close-phase` (570), `idea-form` (466) and `todays-rules` (448) are
unchanged: they were not touched by this redesign and splitting them without a functional reason would
be churn. Recommended as a follow-up when those surfaces next change.
