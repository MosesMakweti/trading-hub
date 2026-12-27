---
name: Traditorium
description: The operating environment for traders: calm soft-blue fintech light mode, bold midnight/cobalt/acid-lime dark mode, one brand.
colors:
  midnight-black: "#030407"
  electric-cobalt: "#1558C9"
  cobalt-bright: "#3570E8"
  cobalt-deep: "#0E3F94"
  acid-lime: "#D4FF24"
  lime-ink: "#5E7A00"
  soft-sky-blue: "#D9EEFC"
  secondary-blue: "#B9DDF7"
  pale-blue: "#EAF5FD"
  white: "#FFFFFF"
  deep-blue: "#183B56"
  muted-grey: "#657789"
  subtle-border: "#DFE8EF"
  charcoal-1: "#0B0E14"
  charcoal-2: "#10141B"
  charcoal-3: "#171C26"
  ink-light: "#0F1A24"
  ink-dark: "#EEF3F8"
typography:
  display:
    fontFamily: "Space Grotesk, Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.1rem"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Space Grotesk, Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Space Grotesk, Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  card-title:
    fontFamily: "Space Grotesk, Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    letterSpacing: "0"
  figure:
    fontFamily: "Space Grotesk, Geist, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.025em"
    fontFeature: "lnum, tnum"
  data:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    fontFeature: "tnum, zero"
rounded:
  sm: "4.4px"
  md: "6.4px"
  lg: "8px"
  xl: "8.8px"
  2xl: "10.4px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.electric-cobalt}"
    textColor: "{colors.white}"
    rounded: "{rounded.lg}"
    height: "32px"
  button-primary-dark:
    backgroundColor: "{colors.cobalt-bright}"
    textColor: "{colors.white}"
    rounded: "{rounded.lg}"
    height: "32px"
  card-light:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink-light}"
    rounded: "{rounded.2xl}"
  card-dark:
    backgroundColor: "{colors.charcoal-1}"
    textColor: "{colors.ink-dark}"
    rounded: "{rounded.2xl}"
  surface-midnight:
    backgroundColor: "{colors.midnight-black}"
    textColor: "{colors.ink-dark}"
    rounded: "{rounded.2xl}"
  highlight-chip:
    backgroundColor: "{colors.acid-lime}"
    textColor: "{colors.midnight-black}"
    rounded: "{rounded.pill}"
  nav-item-active:
    backgroundColor: "{colors.electric-cobalt}"
    textColor: "{colors.white}"
    rounded: "{rounded.md}"
---

# Design System: Traditorium

> Permanent brand and design authority for every Traditorium surface. Product truth lives in
> [PRODUCT.md](PRODUCT.md); implementation detail (token names, utilities, validated chart palette)
> lives in [docs/design-system.md](docs/design-system.md) and
> [docs/ANALYTICS_VISUALIZATION.md](docs/ANALYTICS_VISUALIZATION.md). Tokens are implemented in
> `src/app/globals.css`; when this file and the code disagree, fix one of them, don't fork a third value.

## Overview

**Creative North Star: "The Trader's Command Deck".** A professional trading operation run from one
place: calm enough to sit in for 8–12 hours, precise enough to trust every figure, and with enough
atmosphere that it feels like a place, not a form.

Two personalities, one brand:

- **Light mode: the calm fintech desk.** Pale-blue canvas, white cards, charcoal ink, cobalt interaction,
  cobalt-to-sky gradient hero panels. Spacious and quiet.
- **Dark mode: the night terminal.** Midnight-black foundation, layered charcoal surfaces, electric
  cobalt interaction, selective acid-lime highlights, cinematic module art.

Financial figures are the primary visual objects. Decoration never competes with a number, and nothing
on screen is fabricated: every figure, chart and illustration is either real data or clearly labelled
as an illustration.

**Anti-references:** crypto-neon dashboards, gaming HUDs, generic SaaS card grids, stock-photo
handshakes and rocket ships, rainbow charts, glassmorphism on everything.

## Colors

### Primary
- **Midnight Black** (#030407): dark-mode canvas, sidebar and navigation in dark mode, premium
  midnight cards (`dark surface-midnight`), the logo chip in both themes.
- **Electric Cobalt** (#1558C9): the only interaction colour. Primary buttons, active navigation pill,
  selected tabs and their underline, links, focus rings, the primary chart series. In dark mode it is
  lifted to **Cobalt Bright** (#3570E8), the value that holds 4.5:1 both as ink on midnight and under
  white text. **Cobalt Deep** (#0E3F94) is the gradient end and pressed state.
- **Acid Lime** (#D4FF24): signature highlight, spent selectively: the logo mark, a view's single
  featured figure, progress fills in dark mode, the one highlighted chart mark, live-market pulses.
  Only on midnight or other dark grounds (17.7:1 on midnight; 1.2:1 on white). On light grounds use
  **Lime Ink** (#5E7A00) for text, or a lime fill carrying midnight text.

### Secondary
- **Soft Sky Blue** (#D9EEFC): light-mode identity; hero and financial-overview surfaces, secondary
  buttons, light gradient start.
- **Secondary Blue** (#B9DDF7): gradients, secondary surfaces, secondary chart data in light mode.
- **Pale Blue** (#EAF5FD): light-mode canvas.

### Neutral
- **White** (#FFFFFF): light-mode cards, tables, forms, popovers; button text on cobalt.
- **Charcoal steps** (#0B0E14 / #10141B / #171C26): dark-mode cards, popovers, hover surfaces, layered
  above midnight.
- **Deep Blue** (#183B56): secondary ink and ink on sky surfaces.
- **Muted Grey** (#657789): supporting text (stepped to #5D6F81 on light tiles, #8FA3B5 on dark, to hold
  4.5:1).
- **Subtle Border** (#DFE8EF): light-mode hairlines; dark mode uses white-blue at 9%.
- **Ink** (#0F1A24 light / #EEF3F8 dark): primary text.

### Semantic (state, not brand)
Profit / success green, loss / danger red and warning amber are desaturated OKLCH tokens (`--success`,
`--danger`, `--warning`), never neon, and always paired with a sign, arrow or label.

### Named Rules
**The Cobalt-Only Interaction Rule.** Anything clickable or selected is cobalt; cobalt is never decoration.

**The Lime Scarcity Rule.** At most one lime element per view region. Lime is a highlight, not "profit":
profit stays green, so tables and charts are never flooded with lime.

**The No-Hex-In-Components Rule.** Components consume semantic tokens and utilities (`bg-primary`,
`text-success`, `bg-highlight`); a missing token is added to both themes in `globals.css`.

## Typography

**Families (three, each with one job):**
- **Space Grotesk** — display headings (h1–h3 via base styles), hero figures, KPI and chart headline
  numbers (`.figure`). A technical grotesk with some character: it gives page titles and money the
  presence of a terminal readout without looking like code.
- **Geist Sans** — all interface and reading text, labels, buttons, forms. Neutral and highly legible
  at small sizes.
- **JetBrains Mono** — only prices, times, symbols and identifiers (`.data` or `font-mono`), where a
  slashed zero and tabular digits matter. Never for labels, headings or sentences.

Why not one family: Geist alone made headings and figures indistinguishable from body text ("text
placed on a page"). Why not Inter/Manrope/Jakarta: closer to Geist, so the display role would not
read as a separate voice. Space Grotesk's quirks are kept to large sizes where they help.

### Hierarchy
- **Figure** (`.figure`, Space Grotesk 600, 1.4–3rem, lining tabular digits): financial numbers. The
  largest type on a screen is usually a number.
- **Display** (Space Grotesk 600, 2.1–3.1rem, tracking −0.035em): module hero titles.
- **Headline / Title** (Space Grotesk 600, 1.25–1.875rem): page and section titles.
- **Card title** (Space Grotesk 600, 15px, foreground): card and chart titles — never muted grey.
- **Body** (Geist 400, 14px, 1.5): interface copy; long copy capped near 62ch (`.lede`).
- **Label** (`.label`, Geist 500, 12px, sentence case, muted): names of values and groups. **No
  tracked ALL-CAPS labels** — they read as console output (removed product-wide, Nov 2026).

### Named Rules
**The Tabular Figures Rule.** Every number that can change or be compared uses tabular numerals, a true
minus (−) and an explicit sign for deltas (+1.25R, −$320).

**The Composition-Over-Size Rule.** Hierarchy comes from contrast and placement; not every heading is
large and not every card is oversized.

## Layout

App shell: collapsible sidebar grouped by intent (Command · Performance · Research · Capital · Growth)
with live market status in its footer; sticky top bar; content in a centred column (max 6xl–7xl;
dashboard up to 1600px) with 24px page padding.

Every module opens with a **ModuleHero** (`lg` module home, `md` sub-area, `sm` working page/forms).
Below it, layouts vary by job: spacious and cinematic for overviews, compact and information-dense for
journals, tables and terminals. Chart-first modules (Backtesting, Replay, Simulation terminal) give the
chart the viewport. Spacing rhythm is the 4px grid (4/8/16/24/32). Mobile collapses multi-column grids
to one column; hero figures span the full row; no horizontal page scroll.

## Elevation & Depth

Hybrid: opaque surfaces with layered, soft shadows (`.glass`, `.glass-strong`, `.shadow-elevated`,
theme-aware via `--shadow-color`) plus tonal layering (midnight → charcoal steps) in dark mode.
Glassmorphism (translucent blur on content) is retired; blur appears only on small overlays on art.
`.shadow-glow` is a restrained cobalt bloom for the primary CTA, active nav pill and brand nodes.

**The Depth-By-Layer Rule.** Depth says what floats above what (canvas → card → popover → dialog),
never decoration.

## Shapes

Use the shared 16px panel radius and 10px inset radius for controls. Reserve pills for
chips, badges and status dots. Hairline 1px borders. Candlestick, grid and structure-level geometry
(horizontal levels, dashed references) are the recurring motifs; the brand mark is a "T" beam over a
single candlestick.

## Shared layout contract

Apply this standard to every route, overlay, and loading state. Geometry lives in
`src/app/structure.css`. Theme colours stay in `globals.css` and the existing workspace palettes.

- Use `glass panel` for padded content or `Card` with its own header and body for divided content.
  Use `glass` alone for edge-to-edge lists with padded rows. Keep terminal canvases full bleed.
- Use `panel-grid` with explicit responsive column utilities for peers and `section-stack` between groups.
  Keep headings, filters and actions inside the region they affect. Use `section-row` for wrapping headers.
- Reuse ChartCard, MetricLedger and KpiCard. Align each metric label, figure and context on a common grid.
  Use `metric-label` and `metric-value` for custom measurements. Avoid stacked shadows inside a panel.
- Preserve the same boundaries during loading and when data is absent. Allow tables to scroll locally.
- Before shipping, inspect desktop and narrow mobile widths, both themes, keyboard focus,
  expanded controls, long values, and empty states. Check that content clears persistent navigation.

## Components

**Metric ledger** (`viz/metric-ledger.tsx`): a titled group of related figures as label/value rows led
by one headline row (optional count-up). Use it instead of a wall of identical KPI tiles — Analytics
overview and the Prop Firms market overview use it. **Compact empty state** (`EmptyState size="compact"`):
one row for empty sub-sections, so several empty panels never stack on one page. **Enum values** shown in
the UI go through `lib/enum-label.ts` ("ACTIVE" → "Active"); raw database casing never reaches the screen.

Built on **shadcn/ui (style `base-nova`, Base UI primitives)** in `src/components/ui/`, extended by the
brand layer in `src/components/brand/` and domain components per module. Reuse before creating;
a new primitive goes through shadcn conventions (`components.json`).

### Buttons
- **Primary:** cobalt fill, white text, inset radius, hover brightens with a low cobalt bloom.
- **Outline / Ghost / Secondary:** neutral surfaces; on hero art use the white-on-translucent variant.
- **Focus:** visible cobalt ring in both themes.

### Cards / Containers
- **Light:** white on pale-blue canvas with soft shadow; **Dark:** charcoal on midnight.
- **Hero / overview:** `.bg-hero` (sky gradient light, midnight-cobalt night sky dark).
- **Premium anchor:** `dark surface-midnight` card, identical in both themes, once per view
  (e.g. `KpiCard variant="featured"`).

### Navigation
Sidebar items: icon + label, active = solid cobalt pill with white text; group labels are 10px tracked
uppercase. Tabs: selected = cobalt text and underline.

### Signature components
`ModuleHero` + `HeroStat` (module entrances with oversized figures), `MarketSessionsTimeline` (live,
DST-correct sessions), concept diagrams (`brand/diagrams.tsx`), `InstrumentGlyph` + `RMeter`,
illustrated `EmptyState`, `HeroSkeleton` / `CandleLoader`.

## Do's and Don'ts

- **Do** use real data in every figure and chart; label illustrations as illustrations.
- **Do** keep the Performance Account (virtual) and broker balances visually separate; never sum them.
- **Do** pair colour with a sign, icon or label (P&L, status, limits).
- **Do** make the next required action obvious (Today, forms, empty states).
- **Do** verify both themes and a 390px viewport before calling UI done.
- **Don't** use lime for every profit, neon green/red, rainbow chart palettes or dual-axis charts.
- **Don't** place random stock photography; imagery must be relevant to the module.
- **Don't** replace functional charts with decorative artwork or change financial logic for visuals.
- **Don't** hardcode hex values or Tailwind palette classes in components.

## Dark & Light Modes

Both are first-class and must read as the same brand; dark is the default (`next-themes`, class-based).
Every token is defined for both in `src/app/globals.css`. Theme-independent primitives (`--tdm-*`,
`bg-brand-midnight`, `text-brand-lime`…) are only for surfaces identical in both themes (logo chip,
midnight anchor card, hero art). Hero text is white in both modes because the art keeps a deep field
behind it. Check contrast in each theme separately.

## Photographic & Art Direction

- **Subject matter must belong to the module:** command desks for the Dashboard, pre-market skylines and
  session arcs for Today, market-structure and candle architecture for Strategy Lab and Backtesting,
  data terrain for Analytics, annotated chart archives for the Journal, capital (bullion, allocation)
  for Accounts, trading floors for Prop Firms, global sessions for Edge Review.
- **Treatment:** dark cinematic grade with subtle cobalt lighting and controlled contrast in dark mode;
  cobalt-to-sky grade in light mode; a calm, deep left field for text; a readability scrim always.
- **Current assets** are original procedural renders in `public/art/<scene>-<grade>-<width>.webp`
  (`scripts/generate-art.mjs`, registry `src/components/brand/module-art.ts`), 8:3, 960/1600/2400 wide.
  Photography or generated imagery may replace any file with the same name and aspect; it must be
  licensed or original, with no people, logos or readable text unless deliberately chosen.
- **Performance:** pre-optimised WebP with `srcset`; eager only for the above-the-fold hero, lazy
  elsewhere; never ship large images for small UI.

## Financial Visualization Standards

- One chart kit (`src/components/viz/`, Recharts) and one colour language: polarity (profit / loss /
  neutral), status (warning), identity (validated six-slot palette: cobalt, lime, soft blue, magenta,
  orange, teal), reference (dashed muted ink). Re-validate any palette change with the dataviz
  validator.
- Brand roles: cobalt = primary series; acid lime (`--viz-highlight`) = the one selected/featured mark;
  soft blue = secondary data; grey = comparison and history.
- One y-axis per chart; solid recessive gridlines; dashed lines only for references; tabular tick labels.
- Identity colour follows the entity, never its rank; more than six identities fold into "Other".
- Canvas charts (lightweight-charts) use literal hex/rgba palettes matched to the theme tokens.
- Every chart is backed by real data and has a tooltip; a legend appears for two or more series.

## Motion

Short, purposeful and always off under `prefers-reduced-motion`: hero art settles (1.6s), hero copy and
routes rise in once (0.45–0.7s, expo-out), SVG lines draw on mount, live market dots pulse, cards lift
2px on hover, skeletons carry a slow cobalt sheen. Animate transform and opacity only; never animate
layout; nothing loops except live-state indicators and loaders.

## Product-wide Expectations

- Every module has its own visual character (hero scene, signature visual), inside one token system.
- Operate surfaces (app UI) favour scanability and density; Persuade surfaces (auth, marketing) get full
  cinematic commitment.
- Empty, loading and error states are designed, not blank (illustrated empty state, hero-shaped
  skeleton, branded error recovery).
- Accessibility: 4.5:1 text contrast, visible focus, keyboard paths, ADHD-friendly low friction.
- Verification before shipping UI: both themes, desktop and 390px, no console errors (see CLAUDE.md
  browser workflow).

## Shared interface implementation

Use direct imports so server-rendered layouts can pass children into small client components. Keep data fetching, scoring, currency conversion and access control outside the design system.

| Need | Reuse |
| --- | --- |
| Controls, overlays, form fields and keyboard handling | `components/ui` shadcn Base Nova primitives. Supply an accessible name for every icon-only Button. Use DialogTitle, field labels and visible keyboard focus. |
| Cards and toolbars | Card or GlassSurface for resting material, GlassToolbar for labelled groups, raised glass only for floating content |
| Headings and numbers | SectionHeading in brand/module-hero, MetricLedger and LedgerRow in viz/metric-ledger, static tabular figures for prices and live risk |
| Status and feedback | Badge with a domain label, shared/empty-state, Skeleton inside a labelled busy region, existing Sonner provider |
| Navigation and disclosure | layout/workspaces, Topbar and WorkspaceFrame own navigation and status. Use Tabs for panels, SegmentedControl for a single choice, shared/expandable-panel for optional content that retains form state. |
| Effects | magicui/number-ticker for selected historical totals. Existing analytics/count-up imports remain valid. Pass a finite value only when known. Render unavailable values as text. |

### Tokens and motion

- globals.css owns brand, shadcn theme and text roles. liquid-glass.css owns optical properties and shadows. structure.css owns responsive spacing and radii. interaction-tokens.css maps those layers to Tailwind 4 and defines control sizes, timing and action glow. Use bg-canvas, bg-surface, text-ink, text-subtle-ink, border-divider, p-panel, gap-cluster and gap-section. Prefer font-figure with tabular-nums for metrics. Keep gains, losses and limits on domain semantic colors.
- Use motion/react for new interactions. Import timing and movement from shared/motion-tokens. Press feedback takes 120 ms, disclosure 160 ms and entry 250 ms. Use FadeIn and StaggerList with StaggerItem for short lists. Use movement.layout for reordering, with keyboard move controls alongside drag. Never animate through intermediate financial values during order entry.
- MotionConfig respects the device setting for layout and transforms. Explicitly gate opacity, counters, delays and decorative movement with useReducedMotion. CSS controls use --time-control and --ease-control. Keep the existing route template opt-outs for fixed workspaces. Avoid stacking entrance effects. Loading sheen stops after two passes.
- Review individual registry sources before adding them. Run `npx shadcn view @magicui/number-ticker` to inspect upstream. Keep adaptations and MIT notices together. Check existing APIs before regenerating any local component.

References: [shadcn registry](https://ui.shadcn.com/docs/registry/namespace), [Magic UI](https://magicui.design/docs/installation), [Motion for React](https://motion.dev/docs/react-installation).

## Signed-in shell and daily brief

DeskShell owns the fixed top bar and two independent information rails. Use layout/workspaces.ts for primary navigation and layout/information-rail.tsx for route guidance. Keep a single status bar for each workspace. When adding a fixed scrollport, register its edge in layout/rails.css or reuse WorkspaceFrame. Both docks reserve space at 1440px and above. Each can be compacted or closed. Smaller windows use one focus-managed drawer at a time, closed on navigation.

- Mandatory live limits can move but have no minimize or delete action. Closing the dock keeps the trigger accessible.
- Standard cards use market-session calculations, preparation milestones and user-entered news notes. TradingView embeds load only on request and receive no account or trade data. The read-only desk-brief endpoint derives the current date and user from the session. It must never create a day. Historical workspaces should label live data explicitly.
- Page context follows the route. New cards need a stable ID in rail-preferences.ts and an entry in the rail renderer. Never store trading data in the preferences object.
- Drag using the handle, use its arrow keys, click for move buttons or right-click the header for a context menu. Reset layout restores the default order and expanded cards. Local preferences are scoped by user and browser. The v2 registry assigns each card a side and imports the v1 order and minimized state on first use. Narrow-screen sheet visibility is temporary.
- Compose DraggableCard inside Motion Reorder.Group. Use InteractiveCard for one action, GlassSurface for groups, Progress for known quantities and the existing KpiCard for metrics. Use an existing Badge with a text label for state. Keep destructive actions behind ConfirmDialog.
