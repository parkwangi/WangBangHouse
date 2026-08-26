# File-based Household Ledger MVP

Status: implementation complete; awaiting user review before archival.

## Goal

Deliver a complete local-only Household Ledger page that works without
PostgreSQL or Docker. A user can manage dated income and expense entries, review
one month's totals, and keep the data across local development restarts.

This is phase one of the agreed product order:

1. Household Ledger
2. Calendar
3. Dashboard
4. Wedding

## Scope

In scope:

- A `/ledger` page for one household.
- Calendar-first monthly navigation, selected-day details, a secondary list
  view, and income, expense, and balance summaries.
- Create, edit, and delete flows for Ledger Entries.
- JSON persistence under the ignored local `storage` directory.
- Atomic file replacement and serialized writes for local process safety.
- Shared validator and response contracts.
- Focused repository and application tests.
- Desktop and mobile navigation entry points.

Out of scope:

- PostgreSQL, Docker, schema migrations, and data synchronization.
- Multiple users, accounts, authentication, and authorization.
- Recurring entries, transfers, assets, liabilities, and bank imports.
- Cross-device access and production serverless persistence.
- The separate household Calendar feature, Dashboard, and Wedding migration to
  file storage.

## Acceptance Criteria

- `/ledger` opens without `DATABASE_URL` and without a running database.
- The current month is selected by default and adjacent months can be opened.
- The monthly calendar shows per-day income and expense totals, and selecting a
  date reveals that day's entries.
- The user can switch to a full monthly list without losing CRUD access.
- The user can create an income or expense with date, category, title, amount,
  and optional memo.
- The user can edit and delete an existing Ledger Entry.
- Entries are ordered by date, then most recently updated.
- Monthly income, expense, and balance are derived from the selected entries.
- Invalid or corrupt storage data fails with a user-readable setup error instead
  of being silently discarded.
- Local data is not committed to Git.

## Current Context

- The existing Wedding persistence modules use PostgreSQL directly.
- The latest Wedding schema and its repository code are not aligned; this plan
  does not repair that separate feature area.
- The Household Ledger is a new general-household domain, not the Wedding Budget
  Ledger.
- The initial adapter is file-backed. The exported repository module is the seam
  where a PostgreSQL implementation can replace it later without changing page
  or application callers.

## Steps

1. Record Household Ledger terminology and product scope.
2. Add validator contracts and transport response models.
3. Implement and test the file-backed repository module.
4. Add the application module, Route Handler, and browser client.
5. Build the responsive page and CRUD dialogs.
6. Update navigation and harness documentation.
7. Run focused tests, typecheck, lint, full verification, and production build.

## Verification

- `pnpm --filter @repo/repositories test`
- `pnpm --filter web test`
- `pnpm typecheck`
- `pnpm lint`
- `pnpm harness:check`
- `pnpm verify:build`
- Manual check of `/ledger` create, edit, delete, month navigation, empty state,
  error state, and persistence after restarting `pnpm dev` when practical.

## Decision Log

- 2026-08-25: The user confirmed that "가계부" means a general Household
  Ledger, separate from the Wedding Budget Ledger.
- 2026-08-25: Local JSON files are the first persistence implementation because
  the project is developed on a company computer where running PostgreSQL or
  Docker is not practical.
- 2026-08-25: Browser local storage was rejected because it would prevent server
  rendering and create a larger migration when PostgreSQL is introduced.
- 2026-08-25: The first ledger version records only income and expenses. More
  advanced accounting concepts remain out of scope until the core workflow is
  proven.
- 2026-08-25: The ledger's default monthly view was changed from a transaction
  list to a calendar-first layout. The full list remains available as a
  secondary view.

## Verification Result

- `pnpm harness:check`: passed.
- `pnpm verify:build`: passed; the pre-existing Wedding contract file tracing
  warning remains.
- Repository tests: 4 passed across 2 files.
- Web tests: 8 passed across 3 files.
- Manual read-only check: `/ledger?month=2026-08` and `/api/ledger?month=2026-08`
  returned the expected empty state without creating a local data file.
- Calendar-first follow-up: UI and UI-package lint passed, full typecheck passed,
  and `/ledger` returned the calendar and list controls from the running local
  development server.
