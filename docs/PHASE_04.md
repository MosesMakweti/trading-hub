# Phase 04 · Local production QA

## Scope

Chromium on Linux, signed-in temporary users and isolated PostgreSQL records. The laptop viewport was 1280 × 720. Other route checks used 900px height. A separate short-screen flow used 390 × 420. No deployment or production writes.

A pass means the page rendered without a detected error state or horizontal overflow of the measured workspace. Tables and chart toolbars may scroll inside their own regions. Redirects were checked at their destinations. The development-only chart page deliberately shows the unavailable screen. A pass does not cover every action on that page.

## Route checks

| Route | 1920 | 1440 | 1280 | 820 | 390 | 360 |
|---|---|---|---|---|---|---|
| `/accounts` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/achievements` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/analytics` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/[runId]/analytics` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/[runId]/journal/[date]` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/[runId]/journal/[date]/trades/[tradeId]` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/[runId]/journal` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/[runId]` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/[runId]/session` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/data` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/lab/experiments/[experimentId]` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/lab` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/lab/results/[accountId]` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/lab/studies/[studyId]` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/lab/studies` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/legacy` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/prop/challenges/[challengeId]` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/prop/models/new` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/prop/new` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/prop` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/scripts` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/sessions` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/dashboard` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/dev/viz` | Unavailable | Unavailable | Unavailable | Unavailable | Unavailable | Unavailable |
| `/discipline` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/edge` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/goals` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/journal/[date]` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/journal/[date]/trades/[tradeId]/edit` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/journal/[date]/trades/[tradeId]` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/journal/[date]/trades/new` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/journal/gallery` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/journal` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/mindset` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/prop-firms/[id]/accounts/[accountId]` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/prop-firms/[id]` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/prop-firms/add-account` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/prop-firms` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/replay/[sessionId]` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/settings/data` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/settings/data-management` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/settings/integrations` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/settings` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/settings/routine` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/strategy-lab/[strategyId]` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/strategy-lab/[strategyId]/versions/[version]` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/strategy-lab` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/strategy-lab/patterns` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/today` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/trades-album` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/login` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/register` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/[runId]/replay` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/backtesting/terminal/[accountId]` | Pass | Pass | Pass | Pass | Pass | Pass |
| `/` | Pass | Pass | Pass | Pass | Pass | Pass |

## Reproduction notes

- Check the dock at 1500px. Minimize News & macro, use ArrowDown on Live day limits, drag it back, reload and navigate to Journal. The dock should retain the card settings. Collapse and reload. At 320px open the sheet, then dismiss with Escape.
- A burst of five focus events immediately after opening the rail produced a single brief request including the initial load. The anonymous API probe returned 401 as expected.
- Open Prop Firms at 360px with a CFD firm and check the purchase date filters. The original 17px overflow should be gone.
- Check search using Ctrl+K in a 390 × 420 viewport. Find a saved account and navigate to Journal from the results.
- On a temporary account create a trade, edit the symbol, then export JSON. Re-import with the pending P&L intact. Verify exactly one duplicate is skipped. Test removal only on a disposable record.
- Import recreates trade records from available fields. Images, strategy links and execution history are outside this format. Performance P&L remains system calculated.
- The review does not certify Safari, Firefox, physical touch devices, assistive technology, real broker integrations, private object storage, load capacity or production deployment settings.

## Technical results

- 843 selected tests passed across 77 test files, including pending, settled and breakeven P&L validation.
- TypeScript, production build and whitespace checks passed. Migration execution was disabled for this local build.
- ESLint reported 94 existing warnings, no errors. The build reported a media-storage file-tracing warning. The PostgreSQL driver emitted a concurrent-query deprecation.
- The 56-page matrix used the initial production build. Six affected entries were checked again after corrections in light mode on the final build. The table incorporates those results. Route checks logged no unexpected HTTP errors, non-aborted network failures or browser console errors.
- Reduced-motion interaction checks covered historical result filters and breakdowns, audit views, gallery filters, journal sort and opening, account tabs, export formats, pattern filters and Today navigation. These checks used isolated records.
