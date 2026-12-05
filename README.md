# PayPact

PayPact helps clients and freelancers agree on project milestones, track delivery and revisions, and release project funds as work is approved.

## Project structure

- `apps/site` — public marketing site
- `apps/web` — client and freelancer workspace
- `apps/api` — Express API and Prisma database schema
- `packages/shared` — shared types, validation schemas, transitions, and design tokens

## Requirements

- Node.js 20 or later
- Docker Desktop for the local PostgreSQL database

Install dependencies with `npm install`. Copy `apps/api/.env.example` to `apps/api/.env` and `apps/web/.env.example` to `apps/web/.env`, then configure the values for your environment. For Google sign-in setup, see [Deployment](docs/deployment.md#google-sign-in).

Start PostgreSQL with `npm run db:up`, apply migrations with `npm run db:migrate`, then run each service in its own terminal:

```sh
npm run dev:api
npm run dev:web
npm run dev:site
```

The workspace runs at `http://localhost:5173`, the marketing site at `http://localhost:5174`, and the API at `http://localhost:3001`.

## Checks

```sh
npm run build
npm test
npm run lint
```
