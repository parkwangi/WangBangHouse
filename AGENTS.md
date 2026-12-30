# Agent Harness

Use this file as the first context entry point for AI coding agents working in this repository.

Keep this file short. It is a map to the repository's durable knowledge base, not the knowledge base itself.

## Read First

WangBangHouse is a private household platform. Its local-only areas are:

- Household Ledger: shared income and expenses plus two password-protected personal ledgers.
- Household Budget: one shared plan under Settings for all ledger months.
- Household Calendar: general household schedules.

- Product language: [CONTEXT.md](CONTEXT.md)
- Architecture: [ARCHITECTURE.md](ARCHITECTURE.md)
- Documentation index: [docs/index.md](docs/index.md)
- Feature map: [docs/ai-harness/project-map.md](docs/ai-harness/project-map.md)
- Product specs: [docs/product-specs/index.md](docs/product-specs/index.md)
- Frontend rules: [docs/FRONTEND.md](docs/FRONTEND.md)
- Quality tracker: [docs/QUALITY_SCORE.md](docs/QUALITY_SCORE.md)
- Reliability notes: [docs/RELIABILITY.md](docs/RELIABILITY.md)
- Security notes: [docs/SECURITY.md](docs/SECURITY.md)

## Contributor rules

Write code, comments, commits, PR descriptions and docs in English. Keep the
household interface in Korean. Never bypass Git hooks automatically.

- [Commit convention](docs/commit-convention.md)
- [Testing](docs/testing.md)
- [Linting](docs/linting.md)
- [Comments](docs/comments.md)

## Repository Shape

- `apps/web`: Next.js app, App Router, page UI, route handlers, application use cases, and server-only external adapters.
- `packages/api`: domain response models and transport-facing interfaces.
- `packages/validator`: shared Zod request, form, and boundary contracts.
- `packages/repositories`: file-backed Household Ledger, Budget and Calendar persistence modules.
- `packages/env`: validated environment access.
- `packages/ui`: shared shadcn/ui-style components and utilities.
- `configs`: shared ESLint, Oxlint, Prettier, Tailwind, TypeScript and Vitest settings.

## Main Commands

- Install: `pnpm install`
- Dev server: `pnpm dev`
- Build: `pnpm build`
- Lint: `pnpm lint`
- Types: `pnpm check:types` (alias `pnpm typecheck`)
- Scope tasks with `--filter=web` or `--filter=@repo/repositories`.
- Test: `pnpm test`
- Docs check: `pnpm docs:check`
- Full local verification: `pnpm verify`
- Harness verification: `pnpm harness:check`

When a change touches behavior, run at least `pnpm typecheck` and the narrowest relevant test command. Before handoff, prefer `pnpm harness:check` when practical.

## Environment

The Household Ledger and Household Calendar run without environment setup and store ignored JSON files under `apps/web/storage/local`.

## Hard Rules

- Keep request and form schemas in `packages/validator`.
- Keep response models and transport-facing interfaces in `packages/api`.
- Keep local file persistence in `packages/repositories`; write through a temporary file and atomic replacement.
- Keep environment parsing and access in `packages/env`.
- Keep server-rendered reads behind `apps/web/src/application`; do not call the app's own Route Handlers over HTTP.
- Keep external services that require secrets behind `apps/web/src/adapters` server-only modules.
- Keep reusable UI primitives in `packages/ui`.
- Keep app-specific pages, route handlers, API client wiring, and feature components in `apps/web`.
- Prefer existing package exports over deep relative imports across package boundaries.
- For persistence changes, check the application query, repository, Route Handler, and client API wrapper together.
- User-facing wording must follow [CONTEXT.md](CONTEXT.md).

## Change Workflow

1. Identify the feature area: household ledger, household calendar, shared API, or UI.
2. Read the nearest page/component, application query, repository, and Route Handler before editing.
3. Update validator contracts first, then API response models, when a contract changes.
4. Add or update focused tests when logic is non-trivial or shared.
5. Run relevant verification commands and report anything that could not be run.

## Planning

Small changes can be handled with an inline plan. For larger or ambiguous work, create or update an execution plan under `docs/exec-plans/active`.

Ask the user to provide or refine:

- Goal: the user-visible outcome.
- Scope: files or feature areas that are in or out.
- Acceptance: how to know the work is done.
- Verification: commands or manual checks expected before handoff.

Use [docs/ai-harness/task-template.md](docs/ai-harness/task-template.md) when a task is ambiguous or large.
