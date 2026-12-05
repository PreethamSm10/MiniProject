# Deployment Guide

## Deployment shape

PayPact is an npm-workspaces monorepo. Deploy the API as one long-running Node service, the web app and marketing site as separate static Vite sites, and PostgreSQL on Neon or another managed PostgreSQL 16 provider.

Use custom hosts under the **same registrable domain**, for example:

- `www.example.com` — marketing site
- `app.example.com` — product app
- `api.example.com` — API

The product sends credentialed requests to the API. Session cookies use `SameSite=Lax`, and the readable CSRF cookie must be shared between sibling hosts. Default `vercel.app` and `onrender.com` hosts are on different sites and are not a supported production cookie topology for this configuration.

## Google sign-in

Create a Google OAuth client with application type **Web application**. Add the product app origin as an authorized JavaScript origin (`http://localhost:5173` for local development and `https://app.example.com` in production). This popup-based Google Identity Services flow does not need a redirect URI or client secret.

Configure the same web client ID in both places:

- API: `GOOGLE_CLIENT_ID` in `apps/api/.env` and the API service environment.
- Product app: `VITE_GOOGLE_CLIENT_ID` in `apps/web/.env` and the Vercel build environment.

The API verifies Google's signed ID token, checks its audience and verified email, and stores Google's stable account ID. New users choose Client or Freelancer before continuing. Apply database migrations before enabling sign-in.

## Database

1. Create a PostgreSQL 16 database, a migration owner, and a separate `paypact` runtime role. The runtime role must not own the schema/tables; PostgreSQL owners bypass table-level grants.
2. Set the API service’s `DATABASE_URL` to the restricted runtime role’s private connection string. Keep it in the provider’s secret store; never commit it.
3. Configure `DIRECT_URL` with the migration owner’s connection string. Run migrations as a release/pre-deploy command, temporarily using that connection as `DATABASE_URL`:

   ```sh
   DATABASE_URL="$DIRECT_URL" npm run db:migrate
   ```

4. Seed only when a non-production/demo environment needs sample data:

   ```sh
   npm run db:seed
   ```

The migration requires the separate `paypact` role, grants normal CRUD access to application tables, and restricts ledger, project-event, and processed-webhook tables to `SELECT`/`INSERT`. Confirm that the migration owner is the table owner and the API connects as `paypact` before serving traffic. CI verifies that the runtime role cannot update or delete those append-only rows. Configure backups and test a restore before production launch.

## API service (Render or equivalent)

From the repository root:

- **Build command:** `npm ci && npm run build -w @paypact/shared && npm run build -w @paypact/api`
- **Start command:** `npm run start -w @paypact/api`
- **Pre-deploy command:** `DATABASE_URL="$DIRECT_URL" npm run db:migrate`
- **Health check:** `/api/health`

Set these secrets/configuration values on the API service:

| Variable | Requirement |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | Supplied by the host |
| `DATABASE_URL` | Managed PostgreSQL connection string |
| `DIRECT_URL` | Migration-owner connection string; only used by the pre-deploy migration command |
| `JWT_SECRET` | Random secret of at least 32 characters |
| `BANK_ENCRYPTION_KEY` | 32 random bytes, hex encoded (64 hex characters) |
| `GOOGLE_CLIENT_ID` | Google OAuth Web client ID used to verify Google sign-in tokens |
| `COOKIE_SECURE` | `true` |
| `COOKIE_DOMAIN` | Shared registrable domain, e.g. `.example.com` |
| `APP_URL` | `https://app.example.com` |
| `SITE_URL` | `https://www.example.com` |
| `API_URL` | `https://api.example.com` |
| `CORS_ORIGINS` | Exact comma-separated app/site HTTPS origins |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Configure together for real Razorpay payment links |
| `RAZORPAY_WEBHOOK_SECRET` | Required when real Razorpay keys are configured |
| `PAYOUTS_ENABLED` | Keep `false` until sandbox verification and operator approval |
| `AUTO_APPROVE_AFTER_SECONDS` | Explicit business-approved timeout |
| `SCHEDULER_CRON` | Valid five- or six-field cron expression |
| `UPLOAD_DIR` | Persistent mounted path if local file storage is used |

Generate secrets outside the repository and store them directly in the hosting provider’s secret manager. For example, generate a fresh 32-byte value with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` and transfer it securely.

Production startup rejects weak/missing secrets, insecure cookie configuration, non-HTTPS URLs/origins, mismatched cookie domains, incomplete Razorpay credentials, and enabled payouts without provider credentials. Do not copy development values from `.env.example`.

The current storage adapter is local-disk only. A container filesystem may be ephemeral; mount persistent storage and set `UPLOAD_DIR` to that mount, or add and validate a durable object-storage adapter before accepting uploads in production.

Run one API instance until scheduler coordination and real-provider payout idempotency have been validated across multiple instances. `PAYOUTS_ENABLED` is an operator gate, not a substitute for provider sandbox tests.

## Product app and marketing site (Vercel)

Create one Vercel project for `apps/web` and one for `apps/site`. Keep the repository root as the project root so workspace dependencies are available.

| Project | Build command | Output directory |
|---|---|---|
| Product app | `npm ci && npm run build -w @paypact/shared && npm run build -w @paypact/web` | `apps/web/dist` |
| Marketing site | `npm ci && npm run build -w @paypact/site` | `apps/site/dist` |

Configure SPA fallback rewrites to each app’s `index.html`. Set:

- Product app: `VITE_API_URL=https://api.example.com`, `VITE_SITE_URL=https://www.example.com`, `VITE_GOOGLE_CLIENT_ID=<Google OAuth Web client ID>`
- Marketing site: `VITE_API_URL=https://api.example.com`, `VITE_APP_URL=https://app.example.com`

Rebuild after changing Vite variables; they are embedded into the static bundle. Allow only the exact app/site origins in API `CORS_ORIGINS`. Verify credentialed API calls, CSRF-cookie readability, refresh behavior, and logout over HTTPS after DNS/TLS is active.

## Payment and launch checklist

- Start with Razorpay test credentials and `PAYOUTS_ENABLED=false`.
- Register the webhook endpoint `https://api.example.com/api/webhooks/razorpay` and configure the matching `RAZORPAY_WEBHOOK_SECRET`.
- Verify signed webhook delivery, duplicate delivery, amount/reference matching, refunds, and payout idempotency in provider test mode.
- This repository defaults to `FakeProvider` when Razorpay keys are absent. Do not expose a production service in that configuration; `/api/health` reports the active payment mode and the UI presents simulated funding as demo-only.
- Enable payouts only after finance/operator review and a verified bank-account payout test.
- Confirm HTTPS, cookie domain, CORS allowlist, backups, logs/alerts, upload persistence, and privacy/retention requirements.
- Run `npm audit`, `npm test`, `npm run build`, and `npm run test:e2e` for each release.
- Complete the [money-path gate](./gate-money.md) before launch. Its current status is unverified.
