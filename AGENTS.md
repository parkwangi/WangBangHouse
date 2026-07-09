# Agent Harness

Use this file as the first context entry point for AI coding agents working in this repository.

Keep this file short. It is a map to the repository's durable knowledge base, not the knowledge base itself.

## Read First

WangBangHouse is a wedding planning MVP. It tracks wedding preparation through:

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

- `apps/web`: Next.js app, App Router, route handlers, server data access, page UI.
- `packages/api`: shared domain schemas, types, and contracts.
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

Local PostgreSQL is expected for DB-backed flows.

1. Copy `.env.example` to `.env`.
2. Run `docker compose up -d`.
3. Copy `apps/web/.env.example` to `apps/web/.env.local`.
4. Run `pnpm db:setup`.

Use the same local PostgreSQL password in root `.env` and `apps/web/.env.local`.

## Hard Rules

- Keep shared domain schemas and types in `packages/api`.
- Keep query helpers in `packages/query-kit`.
- Keep reusable UI primitives in `packages/ui`.
- Keep app-specific pages, route handlers, server DB access, and feature components in `apps/web`.
- Prefer existing package exports over deep relative imports across package boundaries.
- For DB-backed mutations or reads, check the matching migration, server module, API route, client API wrapper, and query helper together.
- Keep migrations append-only. Do not edit applied migration files unless explicitly requested.
- User-facing wording must follow [CONTEXT.md](CONTEXT.md).

## Change Workflow

1. Identify the feature area: dashboard, plan, budget, vendors, documents, shared API, query kit, or UI.
2. Read the nearest page/component/server module before editing.
3. Update shared schemas/types first when the contract changes.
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
