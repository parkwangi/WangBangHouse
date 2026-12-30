# File-based Household Ledger MVP

Status: complete. See the [current product spec](../../product-specs/household-ledger.md) for subsequent changes.

## Goal

Deliver a complete local-only Household Ledger page that works without
environment setup. A user can manage dated income and expense entries, review
one month's totals, and keep the data across local development restarts.

This is phase one of the agreed product order:

1. Household Ledger
2. Calendar
3. Dashboard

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

- Data synchronization.
- Multiple users, accounts, authentication, and authorization.
- Recurring entries, transfers, assets, liabilities, and bank imports.
- Cross-device access and production serverless persistence.
- Household Calendar and Dashboard.

## Acceptance Criteria

- `/ledger` opens without environment setup.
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
  Ledger.
- 2026-08-25: Local JSON storage supports server rendering and local development.
- 2026-08-25: The first ledger version records only income and expenses. More
  advanced accounting concepts remain out of scope until the core workflow is
  proven.
- 2026-08-25: The ledger's default monthly view was changed from a transaction
  list to a calendar-first layout. The full list remains available as a
  secondary view.

## Verification Result

- `pnpm harness:check`: passed.
- `pnpm verify:build`: passed.
- Repository tests: 4 passed across 2 files.
- Web tests: 8 passed across 3 files.
- Manual read-only check: `/ledger?month=2026-08` and `/api/ledger?month=2026-08`
  returned the expected empty state without creating a local data file.
- Calendar-first follow-up: UI and UI-package lint passed, full typecheck passed,
  and `/ledger` returned the calendar and list controls from the running local
  development server.
