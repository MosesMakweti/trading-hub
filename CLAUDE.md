@AGENTS.md

# Traditorium — working on the UI

Product truth is in `PRODUCT.md`; the brand and design system is in `DESIGN.md` (tokens implemented in
`src/app/globals.css`, deeper detail in `docs/design-system.md` and `docs/ANALYTICS_VISUALIZATION.md`).
Read both before any UI work. Never change financial calculations, ledgers, analytics definitions or
data models to achieve a visual result, and never show fabricated figures.

## Stack

Next.js 16 App Router (see AGENTS.md: read `node_modules/next/dist/docs/` first) · React 19 · TypeScript ·
Tailwind CSS v4 (CSS-first tokens in `globals.css`) · shadcn/ui `base-nova` on Base UI (`components.json`,
primitives in `src/components/ui/`) · brand layer in `src/components/brand/` · charts in
`src/components/viz/` (Recharts) and lightweight-charts for market charts · Prisma + PostgreSQL · npm.

## Project skills (`.claude/skills/`) — use them

| Task | Skill |
|---|---|
| Visual direction, new surfaces, redesigns | `frontend-design`, then `impeccable` (shape / critique / polish / audit / layout / typeset / animate…) |
| Design system choices, palettes, UX rules, chart types | `ui-ux-pro-max` |
| React / Next.js code, data fetching, performance | `vercel-react-best-practices` |
| Accessibility and interface guideline review | `web-design-guidelines` |
| Adding or changing shadcn/ui components | `shadcn` (note: the shadcn registry host is blocked in cloud sessions; see below) |
| Browser checks, screenshots, Playwright tests | `playwright-cli` |
| Generated graphics / imagery | `prompt-to-design` (offline); `banana`, `cf-image`, `bfl-api`, `flux-image-best-practices` need API keys |

Impeccable reads `PRODUCT.md` and `DESIGN.md`; run `.claude/skills/impeccable/scripts/impeccable context`
once per session before Impeccable work. Sources, versions and licences: `.claude/skills/README.md`.

## UI change checklist

1. Use semantic tokens/utilities only — no raw hex or Tailwind palette classes in components.
2. Reuse `ModuleHero`, `HeroStat`, `EmptyState`, viz kit and shadcn primitives before creating new ones.
3. Real data only; label illustrations. Keep Performance Account (virtual) and broker balances separate.
4. Verify in the browser: dark + light, 1440px + 390px, no console errors (workflow below).
5. Run `npm run typecheck`, `npx eslint <changed files>` and the relevant `npx vitest run <path>`.

## Browser testing in cloud sessions

Chromium is pre-installed (`PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`); Playwright's own browser
download hosts are blocked, so never run `npx playwright install`. The repo's `playwright` devDependency
(1.61) provides the CLI the `playwright-cli` skill uses — call it as `npx --no-install playwright cli …`.

```bash
npm ci                                   # if node_modules is missing (see note on xlsx below)
npx next dev -p 3100 &                   # dev server
npx --no-install playwright cli open http://localhost:3100/login
npx --no-install playwright cli resize 1440 900
npx --no-install playwright cli screenshot --filename=/tmp/login.png
npx --no-install playwright cli close
```

Authenticated pages need a database and a user. A fresh cloud container has PostgreSQL installed but
stopped and no `.env`; for local verification only:

```bash
service postgresql start
su postgres -c "psql -c \"CREATE ROLE trading_hub LOGIN SUPERUSER PASSWORD 'trading_hub_dev';\""
su postgres -c "createdb -O trading_hub trading_hub"
printf 'DATABASE_URL="postgresql://trading_hub:trading_hub_dev@localhost:5432/trading_hub?schema=public"\nAUTH_SECRET="local-dev-only"\n' > .env
npx prisma migrate deploy
# then register a throwaway user at /register; tests use .env.test + `npm run test:db:setup`
```

Screenshots for review go in the session scratchpad, not the repo. `.playwright-cli/` holds CLI output
and is gitignored.

## Known environment limits (cloud sessions)

- Blocked hosts: `ui.shadcn.com` (registry — write or adapt components by hand), `skills.sh`,
  `impeccable.style`, `21st.dev`, `vercel.com`, image CDNs (Unsplash etc.), Playwright browser CDN.
  GitHub and the npm registry are reachable.
- `npm ci` fails on the `xlsx` tarball from `cdn.sheetjs.com`; install with it temporarily pointed at the
  npm registry and restore `package.json`/`package-lock.json` before committing.
