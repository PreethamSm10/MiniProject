# PayPact Build Plan

1. **Phase 0** — Inventory tooling (`docs/tooling.md`), lock decisions, short plan (this file).
2. **Phase 1** — npm workspaces monorepo, docker-compose Postgres 16, Prisma schema + insert-only grants, seed.
3. **Phase 2** — `packages/shared` transitions, fee math, Zod schemas; unit tests green.
4. **Phase 3** — `PaymentProvider`, Fake/Razorpay, webhooks, signature/idempotency tests.
5. **Phase 4** — Full API, services, authz, scheduler (`SKIP LOCKED`), integration tests.
6. **GATE** — `docs/gate-money.md`; no frontend until money path tests pass.
7. **Phase 5** — `apps/web` product UI.
8. **Phase 6** — `apps/site` marketing (design tokens + UI skills; grand-master prompt missing).
9. **Phase 7** — Playwright E2E, security pass, Lighthouse on site.
10. **Phase 8** — Deploy docs (Vercel/Render/Neon) + final report.

## Status at this checkpoint

- **Phases 0–2:** Complete; shared tests pass.
- **Phases 3–4:** Implemented and build-verified. API tests remain unverified because PostgreSQL is unavailable in this environment.
- **Money-path gate:** **UNVERIFIED**. The UI work proceeded with explicit authorization; this is not release approval. See [gate-money.md](./gate-money.md).
- **Phases 5–6:** Product workflows and marketing site implemented; all workspace builds and both mocked browser E2E tests pass.
- **Phase 7:** Playwright coverage and dependency/security hardening are present; `npm audit` reports no vulnerabilities. Lighthouse on the production marketing build scored **99 performance, 100 accessibility, 100 best practices, and 100 SEO**. PostgreSQL-backed security/integration checks remain outstanding.
- **Phase 8:** Deployment guidance and CI checks are present. CI itself has not been run from this environment; production deployment is not verified.
