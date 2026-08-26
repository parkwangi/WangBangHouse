# Agent Harness

Use this file as the first context entry point for AI coding agents working in this repository.

Keep this file short. It is a map to the repository's durable knowledge base, not the knowledge base itself.

## Read First

WangBangHouse is a private household platform. Its first local-only feature is:

- Household Ledger: general household income and expense records.

Its Wedding area tracks preparation through:

- Dashboard: summary view with D-day and budget progress.
- Plan: calendar for dated wedding preparation schedule items.
- Budget Ledger: money spent, contracted, paid, and remaining.
- Vendors: wedding vendor records.
- Documents: wedding-related files and metadata.

- Product language: [CONTEXT.md](CONTEXT.md)
- Architecture: [ARCHITECTURE.md](ARCHITECTURE.md)
- Documentation index: [docs/index.md](docs/index.md)
- Feature map: [docs/ai-harness/project-map.md](docs/ai-harness/project-map.md)
- Product specs: [docs/product-specs/index.md](docs/product-specs/index.md)
- Frontend rules: [docs/FRONTEND.md](docs/FRONTEND.md)
- Quality tracker: [docs/QUALITY_SCORE.md](docs/QUALITY_SCORE.md)
- Reliability notes: [docs/RELIABILITY.md](docs/RELIABILITY.md)
- Security notes: [docs/SECURITY.md](docs/SECURITY.md)

## Repository Shape

- `apps/web`: Next.js app, App Router, page UI, route handlers, application use cases, and server-only external adapters.
- `packages/api`: domain response models and transport-facing interfaces.
- `packages/validator`: shared Zod request, form, and boundary contracts.
- `packages/repositories`: file-backed Household Ledger persistence and PostgreSQL-backed Wedding persistence modules.
- `packages/env`: validated environment access.
- `packages/constants`: constants shared across package seams.
- `packages/query-kit`: shared query key and query option helpers.
- `packages/ui`: shared shadcn/ui-style components and utilities.
- `packages/configs`: shared eslint, prettier, and tailwind config packages.
- `database/migrations`: SQL migrations.
- `scripts/db`: local database migration and development seed scripts.

## Main Commands

- Install: `pnpm install`
- Dev server: `pnpm dev`
- Build: `pnpm build`
- Lint: `pnpm lint`
- Typecheck: `pnpm typecheck`
- Test: `pnpm test`
- Docs check: `pnpm docs:check`
- Full local verification: `pnpm verify`
- Harness verification: `pnpm harness:check`
- Database setup: `pnpm db:setup`

When a change touches behavior, run at least `pnpm typecheck` and the narrowest relevant test command. Before handoff, prefer `pnpm harness:check` when practical.

## Environment

The Household Ledger runs without environment setup and stores ignored local
data under `apps/web/storage/local`.

Local PostgreSQL is expected only for DB-backed Wedding flows.

1. Copy `.env.example` to `.env`.
2. Run `docker compose up -d`.
3. Copy `apps/web/.env.example` to `apps/web/.env.local`.
4. Run `pnpm db:setup`.

Use the same local PostgreSQL password in root `.env` and `apps/web/.env.local`.

## Hard Rules

- Keep request and form schemas in `packages/validator`.
- Keep response models and transport-facing interfaces in `packages/api`.
- Keep PostgreSQL queries and transaction-backed persistence in `packages/repositories`.
- Keep local file persistence in `packages/repositories`; write through a temporary file and atomic replacement.
- Keep environment parsing and access in `packages/env`.
- Keep server-rendered reads behind `apps/web/src/application`; do not call the app's own Route Handlers over HTTP.
- Keep external services that require secrets behind `apps/web/src/adapters` server-only modules.
- Add values to `packages/constants` only when more than one runtime package consumes them.
- Keep query helpers in `packages/query-kit`.
- Keep reusable UI primitives in `packages/ui`.
- Keep app-specific pages, route handlers, API client wiring, and feature components in `apps/web`.
- Prefer existing package exports over deep relative imports across package boundaries.
- For DB-backed mutations or reads, check the matching migration, application query, repository, Route Handler, client API wrapper, and query helper together.
- Keep migrations append-only. Do not edit applied migration files unless explicitly requested.
- User-facing wording must follow [CONTEXT.md](CONTEXT.md).

## Change Workflow

1. Identify the feature area: household ledger, dashboard, plan, budget, vendors, documents, shared API, query kit, or UI.
2. Read the nearest page/component, application query, repository, and Route Handler before editing.
3. Update validator contracts first, then API response models, when a contract changes.
4. Keep migrations append-only. Do not edit applied migration files unless explicitly requested.
5. Add or update focused tests when logic is non-trivial or shared.
6. Run relevant verification commands and report anything that could not be run.

## Planning

Small changes can be handled with an inline plan. For larger or ambiguous work, create or update an execution plan under `docs/exec-plans/active`.

Ask the user to provide or refine:

- Goal: the user-visible outcome.
- Scope: files or feature areas that are in or out.
- Acceptance: how to know the work is done.
- Verification: commands or manual checks expected before handoff.

Use [docs/ai-harness/task-template.md](docs/ai-harness/task-template.md) when a task is ambiguous or large.
