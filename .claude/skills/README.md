# Project skills

Committed so every Claude Code session (local or cloud) has them. Each was installed with the
command its upstream documents (or, where noted, copied from the upstream repo when the documented
installer's host is blocked in cloud sessions), and diffed against the upstream source on install.

## Design & frontend toolkit

| Skill (folder) | Source (commit / version) | Licence | Installed with |
|---|---|---|---|
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills) `skills/frontend-design` (e4bb5d9) | Apache-2.0 | `npx skills add anthropics/skills --skill frontend-design --agent claude-code -y` |
| `ui-ux-pro-max` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (8dcc92c) | MIT | `npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max --agent claude-code -y` (identical to the repo's `.claude/skills/ui-ux-pro-max`) |
| `impeccable` (+ `.claude/agents/impeccable-*.md`) | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (89dd7ea, v4.12.0) | Apache-2.0 | Copied from the repo's `.claude/` build — `npx impeccable install` cannot reach `impeccable.style` from cloud sessions |
| `vercel-react-best-practices` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) `skills/react-best-practices` (5a37a63) | MIT | `npx skills add vercel-labs/agent-skills --skill vercel-react-best-practices --agent claude-code -y` |
| `web-design-guidelines` | same repo (5a37a63) | MIT | `npx skills add vercel-labs/agent-skills --skill web-design-guidelines --agent claude-code -y` |
| `shadcn` | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) (c1ead5c) | MIT | `npx skills add shadcn/ui --skill shadcn --agent claude-code -y` |
| `playwright-cli` | [microsoft/playwright-cli](https://github.com/microsoft/playwright-cli) via `@playwright/cli` 0.1.25 | Apache-2.0 | `playwright-cli install --skills` (project scope). Run it through the repo's own Playwright: `npx --no-install playwright cli …` |

Not installed: Anthropic's `webapp-testing` (needs Python Playwright, which this project doesn't use).

## Image skills (vetted)

Installed 2026-11-30 from entries in the catalogue
[zhuyansen/awesome-ai-image-skills](https://github.com/zhuyansen/awesome-ai-image-skills)
(a link list — it ships no skills itself). Each skill was read before install;
none was executed during install. Every skill keeps its upstream MIT `LICENSE`.

| Skill (folder) | Source (commit) | What it does | Needs |
|---|---|---|---|
| `prompt-to-design` | [hassancs91/claude-image-generation](https://github.com/hassancs91/claude-image-generation) `level-1-image-generator` (f533831) | Code-drawn posters, covers, gradients, geometric/typographic graphics — **no image model, no API, no network** | Python 3, Pillow, numpy (bundled OFL fonts) |
| `cf-image` | same repo, `level-3-image-generator` (f533831) | Text-to-image with Cloudflare Workers AI (flux-1-schnell) | `CF_ACCOUNT_ID`, `CF_API_TOKEN` in `.env`; `requests`, `python-dotenv`; host `api.cloudflare.com` |
| `flux-image-best-practices` | [black-forest-labs/skills](https://github.com/black-forest-labs/skills) (8907d51) | Official FLUX prompting guide (T2I, I2I, JSON prompts, hex colours, typography) — documentation only | nothing |
| `bfl-api` | same repo (8907d51) | Official FLUX API integration guide with Python/TypeScript examples | `BFL_API_KEY`; host `api.bfl.ai` |
| `banana` | [AgriciDaniel/banana-claude](https://github.com/AgriciDaniel/banana-claude) `skills/banana` (08e329b) | Plan → approve → generate/edit with Google Gemini (Nano Banana); shows the exact plan and requires explicit approval before every paid call | `GEMINI_API_KEY`; host `generativelanguage.googleapis.com` |

## Local changes from upstream
- `prompt-to-design`: renamed folder; upstream example PNGs (`outputs/`) left out.
  Its SKILL.md writes to `/mnt/user-data/outputs/` — write somewhere in the repo
  or a scratch folder instead.
- `cf-image`: renamed folder; the run command path in SKILL.md updated to match.

## Not installed (and why)
- 84 catalogue entries are MCP servers, not skills.
- `AKCodez/higgsfield-claude-skills`, `dancolta/gen-images-skill`: no licence — can't be redistributed.
- `hassancs91 … level-2-image-generator`: installs npm packages and a bundled prebuilt native binary.
- Video-only FLUX 3 skills and storybook/narration skills: not relevant to this project.

API keys belong in `.env` (gitignored) or the environment's network secrets — never in these folders.
In Claude Code on the web, each skill's API host must also be allowed by the environment's network policy.
