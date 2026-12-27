# Phase 03 · Page review

Each row tracks a Next.js page entry. API handlers and loading and error boundaries are inventoried separately. Checks use isolated local data. A page pass records desktop and mobile rendering, not every mutation.

## Work order

1. Daily operations, Journal and reporting
2. Research, historical sessions and terminal
3. Capital, review and personal development
4. Preferences, access and recovery
5. Production route matrix and interaction checks

| Route | Main UI or route behavior | Selected loaders | Verification |
|---|---|---|---|
| `/accounts` | AccountsHero, AccountsView, PerformanceAccountSection | requireUser | Desktop + mobile |
| `/achievements` | GoalRing, AchievementBadge, AchievementCabinet | requireUser, getProgressSummary | Desktop + mobile |
| `/analytics` | AnalyticsModule | requireUser, getTraderTodayKey | Desktop + mobile |
| `/backtesting/[runId]/analytics` | BacktestAnalyticsView | loadOwnedRun, getBacktestAnalytics | Desktop + mobile |
| `/backtesting/[runId]/journal/[date]` | Simulated day journal | loadOwnedRun, runInBacktestRun | Desktop + mobile |
| `/backtesting/[runId]/journal/[date]/trades/[tradeId]` | WorkspaceProvider, TradeWorkspace | loadOwnedRun, runInBacktestRun, getTrade, getDailyMarketContextForAsset | Desktop + mobile |
| `/backtesting/[runId]/journal` | BacktestJournalView | loadOwnedRun, runInBacktestRun, listDailyPerformanceSummaries, listClosedDayKeys | Desktop + mobile |
| `/backtesting/[runId]` | Open canonical session | Parent layout or client | Desktop + mobile |
| `/backtesting/[runId]/session` | BacktestSessionShell, ReplayStatusCard, WorkspaceProvider, WorkspaceEditableProvider | loadOwnedRun, loadTradingWorkspace, getReplayState | Desktop + mobile |
| `/backtesting/data` | ResearchHeader, SimulationNav, HistoricalDataPanel | requireUser | Desktop + mobile |
| `/backtesting/lab/experiments/[experimentId]` | FlaskConical, LogCard, AlertTriangle, ResultsTable, DiffView | requireUser, requireExperimentComparison | Desktop + mobile |
| `/backtesting/lab` | ResearchHeader, CreateLabAccountDialog, SimulationNav, SimAccountCard | requireUser | Desktop + mobile |
| `/backtesting/lab/results/[accountId]` | EquityCurve, StatsKpis, TradeInspector, StatsTable | requireUser, getBacktestResults | Desktop + mobile |
| `/backtesting/lab/studies/[studyId]` | StudyStatusSelect, StatsKpis, AddSetupForm, StatsTable, ObservationList | requireUser, getStudyDetail | Desktop + mobile |
| `/backtesting/lab/studies` | ResearchHeader, CreateStudyDialog, SimulationNav, SampleBadge | requireUser, listStudies | Desktop + mobile |
| `/backtesting/legacy` | ResearchHeader, CreateBacktestRunDialog, SimulationNav, BacktestingOverview | requireUser | Desktop + mobile |
| `/backtesting` | ResearchHeader, SimulationNav, SimAccountCard, History | requireUser | Desktop + mobile |
| `/backtesting/prop/challenges/[challengeId]` | DeleteSessionButton, SimStatusPill | requireUser, getPropOverview | Desktop + mobile |
| `/backtesting/prop/models/new` | ResearchHeader, SimulationNav, FirmModelBuilder | requireUser | Desktop + mobile |
| `/backtesting/prop/new` | ResearchHeader, SimulationNav, PurchaseChallenge | requireUser | Desktop + mobile |
| `/backtesting/prop` | ResearchHeader, Plus, SimulationNav, ChallengeCard | requireUser, getPropOverview | Desktop + mobile |
| `/backtesting/scripts` | ResearchHeader, SimulationNav, ScriptWorkbench | requireUser | Desktop + mobile |
| `/backtesting/sessions` | ResearchHeader, SimulationNav, SessionLibrary | requireUser, listLibrary | Desktop + mobile |
| `/dashboard` | DayTools, TodayPanel, CommandBar, performance charts | requireUser, getTraderTodayKey | Desktop + mobile |
| `/dev/viz` | Development chart catalogue | Parent layout or client | Expected unavailable screen (streamed HTTP 200) |
| `/discipline` | ModuleHero, HeroStatGrid, HeroStat, StreakCards, LifetimeStats, ActivityCalendar | requireUser, getDisciplineOverview | Desktop + mobile |
| `/edge` | WeeklyAuditWorkspace | requireUser, loadAuditWorkspace | Desktop + mobile |
| `/goals` | ActiveGoalPanel, NewGoalButton, Flag, StreakOverview, GoalHistory | requireUser, getProgressSummary | Desktop + mobile |
| `/journal/[date]` | Day journal, notes and executions | requireUser, getTraderTodayKey | Desktop + mobile |
| `/journal/[date]/trades/[tradeId]/edit` | TradeForm | requireUser | Desktop + mobile |
| `/journal/[date]/trades/[tradeId]` | TradeWorkspace | requireUser, getTrade | Desktop + mobile |
| `/journal/[date]/trades/new` | TradeForm | requireUser, getTradeFormOptions | Desktop + mobile |
| `/journal/gallery` | TradeGallery | requireUser, listAllTrades, listTradePreviewImages | Desktop + mobile |
| `/journal` | JournalHero, RecordBook, JournalCalendar | requireUser | Desktop + mobile |
| `/mindset` | MindsetDashboard | requireUser | Desktop + mobile |
| `/prop-firms/[id]/accounts/[accountId]` | AccountWorkspace | requireUser, getAccountDetail, getStageRuleHealth, getLedgerDerivedBalances | Desktop + mobile |
| `/prop-firms/[id]` | CompanyWorkspace | requireUser, getUserPropFirmDetail | Desktop + mobile |
| `/prop-firms/add-account` | AddAccountWizard | requireUser, listUserPropFirms | Desktop + mobile |
| `/prop-firms` | PropFirmsView | requireUser, ensureLegacyPropFirmsMigrated | Desktop + mobile |
| `/replay/[sessionId]` | Open weekly audit with saved scope | requireUser, getReplayReviewSession | Desktop + mobile |
| `/settings/data` | PreferenceHeading, ImportTradesForm, format downloads | Parent layout or client | Desktop + mobile |
| `/settings/data-management` | DataManagementView | requireUser, getDataCounts | Desktop + mobile |
| `/settings/integrations` | IntegrationsView | requireUser, listApiTokens | Desktop + mobile |
| `/settings` | Appearance, TraderTimezoneCard, PsychologyResetCard, CelebrationsCard | requireUser | Desktop + mobile |
| `/settings/routine` | PreferenceHeading, PreparationScheduleCard, RoutineEditor | requireUser | Desktop + mobile |
| `/strategy-lab/[strategyId]` | StrategyWorkspace | requireUser | Desktop + mobile |
| `/strategy-lab/[strategyId]/versions/[version]` | StrategyVersionSnapshotView | requireUser, getStrategyVersion | Desktop + mobile |
| `/strategy-lab` | StrategyLabView | requireUser | Desktop + mobile |
| `/strategy-lab/patterns` | PatternLibraryView | requireUser, listEntryModelPatterns | Desktop + mobile |
| `/today` | WorkspaceProvider, TodayV3Workspace, TodayWorkspace | requireUser, getTraderTodayKey, loadTradingWorkspace | Desktop + mobile |
| `/trades-album` | TradesAlbum | requireUser, listAllTrades | Desktop + mobile |
| `/login` | LoginForm | Parent layout or client | Desktop + mobile |
| `/register` | Registration form | registerUser, signIn | Desktop + mobile |
| `/backtesting/[runId]/replay` | ReplayWorkspace, TodayWorkspace | loadOwnedRun | Desktop + mobile |
| `/backtesting/terminal/[accountId]` | SimTerminal | requireUser, getSimAccountState | Desktop + mobile |
| `/` | Redirect | auth | Desktop + mobile |

## Implementation decisions

- Keep the existing Dashboard, Today, Analytics, Journal book and trade editor, Album, Strategy Lab editor, Mindset, Discipline, Accounts, Goals and Achievements layouts. They already use specialised layouts and real data sources.
- Improve discovery in the trade gallery and pattern catalogue, and give archived strategy versions a separate summary.
- Refine research detail headers, session links and result navigation. Retain market controls and calculation services.
- Improve weekly audit progress, capital navigation and the purchased-account wizard.
- Unify preferences navigation, trade transfers, account data controls, authentication and unavailable-page states.
- Keep production data, migrations, API contracts and calculations out of scope.

## Verification notes

Desktop and mobile checks used Chromium at 1440 and 390 CSS pixels against local production builds. The final pass replaced the earlier results for the affected research, replay, account wizard and strategy snapshot entries. The development chart catalogue calls `notFound()` in production. Its streamed response displays the unavailable page.

- Checked 17 entries at 820px, including Dashboard, Journal, Edge, the account wizard and Preferences. Switched the signed-in workspace to light mode and tested the global menu. The separate guest browser retained its own theme.
- Confirmed account setup advances to Model after firm selection and returns to Firm on Back.
- Local fixtures were created for a temporary account and cleaned up after the browser runs. No fixtures were added to product code.
- Exercised authentication, Journal sort, search and record opening, gallery reset, audit views, company and account tabs, preferences navigation, JSON, CSV and Excel downloads, pattern filtering and research breakdowns.
- Exercised Today from plan and preparation through a local idea, recorded entry and reflection. Confirmed the reflection survived refresh.
- The interaction pass used reduced motion. It did not exercise every keyboard sequence, destructive action, external integration or live storage provider.
- Legacy session and weekly audit links use a client replacement after server-side resolution. A direct link remains available if navigation does not complete.
- TypeScript and the production build passed. Database migration was skipped. ESLint reported 94 warnings and no errors. Vitest passed 800 tests across 74 selected suites. The existing Turbopack media-storage tracing warning and PostgreSQL client deprecation remain.

## route.ts

- `src/app/api/auth/[...nextauth]/route.ts`
- `src/app/api/desk-brief/route.ts`
- `src/app/api/export/trades/route.ts`
- `src/app/api/media/[id]/route.ts`
- `src/app/api/media/upload/route.ts`
- `src/app/api/v1/me/route.ts`
- `src/app/api/v1/media/[mediaAssetId]/recognize-trade-plan/route.ts`
- `src/app/api/v1/media/[mediaAssetId]/route.ts`
- `src/app/api/v1/media/route.ts`
- `src/app/api/v1/strategies/[id]/route.ts`
- `src/app/api/v1/strategies/route.ts`
- `src/app/api/v1/trades/route.ts`

## error.tsx

- `src/app/(app)/accounts/error.tsx`
- `src/app/(app)/achievements/error.tsx`
- `src/app/(app)/analytics/error.tsx`
- `src/app/(app)/backtesting/error.tsx`
- `src/app/(app)/dashboard/error.tsx`
- `src/app/(app)/error.tsx`
- `src/app/(app)/goals/error.tsx`
- `src/app/(app)/strategy-lab/error.tsx`
- `src/app/(app)/trades-album/error.tsx`

## loading.tsx

- `src/app/(app)/accounts/loading.tsx`
- `src/app/(app)/achievements/loading.tsx`
- `src/app/(app)/analytics/loading.tsx`
- `src/app/(app)/backtesting/[runId]/analytics/loading.tsx`
- `src/app/(app)/backtesting/[runId]/journal/[date]/loading.tsx`
- `src/app/(app)/backtesting/[runId]/journal/loading.tsx`
- `src/app/(app)/backtesting/[runId]/session/loading.tsx`
- `src/app/(app)/backtesting/loading.tsx`
- `src/app/(app)/dashboard/loading.tsx`
- `src/app/(app)/discipline/loading.tsx`
- `src/app/(app)/edge/loading.tsx`
- `src/app/(app)/goals/loading.tsx`
- `src/app/(app)/journal/[date]/loading.tsx`
- `src/app/(app)/journal/[date]/trades/[tradeId]/edit/loading.tsx`
- `src/app/(app)/journal/[date]/trades/[tradeId]/loading.tsx`
- `src/app/(app)/journal/[date]/trades/new/loading.tsx`
- `src/app/(app)/journal/gallery/loading.tsx`
- `src/app/(app)/journal/loading.tsx`
- `src/app/(app)/loading.tsx`
- `src/app/(app)/mindset/loading.tsx`
- `src/app/(app)/prop-firms/[id]/accounts/[accountId]/loading.tsx`
- `src/app/(app)/prop-firms/[id]/loading.tsx`
- `src/app/(app)/prop-firms/add-account/loading.tsx`
- `src/app/(app)/prop-firms/loading.tsx`
- `src/app/(app)/settings/loading.tsx`
- `src/app/(app)/settings/plan/loading.tsx`
- `src/app/(app)/settings/routine/loading.tsx`
- `src/app/(app)/strategy-lab/[strategyId]/loading.tsx`
- `src/app/(app)/strategy-lab/loading.tsx`
- `src/app/(app)/today/loading.tsx`
- `src/app/(app)/trades-album/loading.tsx`
