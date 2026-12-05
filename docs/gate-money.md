# Money-Path Gate

**Current status: UNVERIFIED — do not treat this gate as passed.**

The shared package and API compile, and shared unit tests pass. PostgreSQL-backed API/integration tests have not run in this environment because the Docker daemon was unavailable and no local PostgreSQL server was listening on port 5432. The browser E2E suite uses mocked API responses; it verifies UI behavior, not payment or ledger correctness.

The product UI was continued only after the project owner explicitly authorized proceeding while this gate remained unverified. This does not waive the gate for a release.

## Required local verification

From the repository root in PowerShell:

```powershell
npm run db:up
$env:DATABASE_URL = "postgresql://paypact:paypact@localhost:5432/paypact"
npm run db:migrate
npm test
npm run test:e2e -w @paypact/api
```

Keep the API test environment on `FakeProvider`; the tests must not use live payment credentials. `npm test` includes the shared unit tests and the API's webhook, milestone-release, authorization, scheduler, and integration tests. The dedicated API E2E command runs the complete funding-to-release integration flow against PostgreSQL.

## Acceptance evidence

The gate may be marked **PASSED** only after all of the following pass against PostgreSQL 16:

- Shared paise math and milestone transition tests.
- API signature verification and webhook replay/idempotency tests.
- Funding → submission → approval → payout ledger flow, including the platform fee.
- Revision cap, dispute path, termination split, and authorization checks.
- Auto-approval timing and competing scheduler/release attempts.
- Uploaded deliverables are readable only by project parties.
- The non-owner `paypact` runtime role can read/insert append-only tables but cannot update/delete them.

Before enabling real payouts, separately verify Razorpay test-mode payment links, webhook delivery/replay, payout/refund behavior, and provider idempotency. Keep `PAYOUTS_ENABLED=false` until operator sign-off. Passing the fake-provider suite is not evidence that a real payout settled.
