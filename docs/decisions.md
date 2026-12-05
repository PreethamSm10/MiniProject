# PayPact Locked Decisions

Do not re-open without an explicit product change request.

| Decision | Choice | Reason |
|----------|--------|--------|
| Runtime | Node 20+ (engines), TypeScript throughout | Brief lock; host has Node 26 — compatible with `>=20` |
| API | Express + Zod + Pino + Helmet + CORS allowlist + express-rate-limit | Brief lock; mature JSON API stack |
| ORM / DB | Prisma + PostgreSQL 16 (Docker local, Neon prod) | Brief lock; typed schema + migrations |
| Scheduler | node-cron | Brief lock; simple in-process job for auto-approve |
| Tests | Vitest + Supertest (API), Playwright (E2E) | Brief lock |
| Web app | React 18, Vite, Tailwind, shadcn/ui, RHF+Zod, TanStack Query, Framer Motion, react-router | Brief lock |
| Layout | `apps/api`, `apps/web`, `apps/site`, `packages/shared` | Brief lock; clear marketing vs product vs API |
| Money | Integer paise only (Prisma `BigInt`) | Avoid float rounding; INR subunit |
| Reject path | `SUBMITTED → DISPUTED` (no direct refund) | Refunds only via dispute/termination |
| Payments | `PaymentProvider` + `RazorpayProvider` / `FakeProvider` | Testability; missing keys → FakeProvider |
| Payouts flag | `PAYOUTS_ENABLED` default `false` | Operator gate after test-mode validation |
| Package manager | npm workspaces | pnpm/yarn not installed on builder machine |
| Auth | bcrypt(12) + JWT httpOnly cookie + CSRF | Brief lock |
| Copy framing | “funded before work starts” / “released per approved milestone” | Avoid regulated-escrow claims |
| Icons / type | Phosphor + Geist 400–600, emerald accent, dark default | Brief design rules |
| Shared UI tokens | `packages/shared/tokens.css` | One product look across site + app |
