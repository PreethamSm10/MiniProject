# PayPact Tooling Inventory

Generated during Phase 0. Only tools actually present are listed; nothing invented.

## MCP servers (session)

| Server | What it is | Applies? | How used |
|--------|------------|----------|----------|
| `cursor-app-control` | Workspace root, repos, dialogs, plugins | Yes | `move_agent_to_root` into PayPact; project scaffolding control |
| `cursor-origin` | Cursor Origin git host APIs | No | Not Origin-hosted; skipped |
| `cursor-ide-browser` | In-IDE browser automation + CDP | Yes (Phase 7) | E2E smoke / marketing screenshots when needed |
| `cursor-subscriptions` | Event subscriptions (GitHub/Slack/Linear/Origin) | No | No CI/PR subscription loop required for greenfield build |
| `cursor-computer-use` | Desktop mouse/keyboard automation | No | Not needed for monorepo build |
| `plugin-21st-21st` | 21st.dev UI component marketplace | Yes (Phase 5–6) | Search/install marketing & app UI blocks when helpful |
| `plugin-supabase-supabase` | Supabase projects/SQL/docs | No | Stack locks Postgres via Docker + Neon, not Supabase |
| `plugin-mongodb-mongodb` | MongoDB queries/Atlas | No | PostgreSQL only |
| `plugin-shadcn-shadcn` | shadcn registry search/add helpers | Yes (Phase 5–6) | Discover/install shadcn components for `apps/web` and `apps/site` |
| `plugin-vercel-vercel` | Vercel deploy/docs/env | Partial (Phase 8) | Deployment docs + optional project wiring; docs search for platform notes |
| `plugin-lovable-lovable` | Lovable cloud app builder | No | Building locally in this monorepo |
| `plugin-replit-replit` | Replit app builder | No | Local monorepo, not Replit |
| `plugin-prisma-Prisma` | Prisma MCP (if tools load) | Partial | Prefer Prisma CLI in-repo; use MCP only if schema helpers are available |

## Cursor native tools (`cursor` namespace)

| Tool | Applies? | Use |
|------|----------|-----|
| `WebSearch` / `WebFetch` | Yes | Razorpay webhook/signature and Payment Link docs |
| `Task` | Yes | Parallel sub-work for packages/apps when useful |
| `ReadLints` | Yes | Frontend/API TypeScript diagnostics |
| `GenerateImage` | No | Design uses Phosphor icons + tokens; no generative imagery required |
| Others (goals, notebook, SCM connect) | No | Not required for this build |

## Skills / plugins (attached or available)

| Skill | Applies? | Use |
|-------|----------|-----|
| `ui-ux-pro-max` | Yes | Design-system search for product/marketing direction |
| `vengeance-ui` | Yes | Prefer registry motion/UI pieces over one-offs |
| `shadcn` | Yes | Canonical shadcn CLI/composition rules for both frontends |
| `21st-ui` | Yes | Catalog search for heroes/nav/sections on marketing site |
| Vercel / Prisma / GSAP / Supabase / Mongo skills | Partial | Prisma/Vercel docs skills if needed; skip Mongo/Supabase |

## CLIs present on machine

| CLI | Version / notes | Applies? | Use |
|-----|-----------------|----------|-----|
| Node.js | v26.11.1 (brief asks Node 20; no nvm/fnm) | Yes | Runtime; engines field documents `>=20` |
| npm | 11.20.0 | Yes | Workspace package manager (pnpm/yarn absent) |
| Docker / Compose | 29.9.2 / v5.6.1 | Yes | Local PostgreSQL 16 |
| Git | 2.56.0 | Yes | Repo history |
| Python | 3.15.0 | Yes | `ui-ux-pro-max` search script |
| npx / Playwright | npx 11.20.0; Playwright 1.65.1 | Yes | shadcn add, E2E |
| `gh` | **Not installed** | No | PR automation skipped; use git only |
| `pnpm` / `yarn` | **Not installed** | No | npm workspaces instead |

## Expected but missing

- Dedicated **GitHub MCP** — not present; use git CLI (no `gh`).
- Dedicated **Razorpay / Express docs MCP** — not present; use `WebFetch` + official docs.
- **Database MCP for Neon/Postgres schema checks** — not present; use Prisma CLI + docker-compose `psql`.
- **`.cursor/rules/paypact-design.mdc`** — not present at start; created from brief design rules.
- **Marketing “grand master” prompt file** — not found in workspace/transcripts; site built from brief design rules + UI skills, noted as a deviation.
