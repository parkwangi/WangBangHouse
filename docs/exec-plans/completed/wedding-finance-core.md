# Wedding Local Planning Core

Status: completed 2026-09-07.

## Goal

Make Wedding useful without database setup by keeping preparation schedules,
contracted purchases, cumulative paid amounts, remaining balances, and Budget
Item contract details in local storage.

## Scope

In scope:

- Store all Wedding metadata in one ignored `wedding.json` aggregate.
- Validate the complete file on read, serialize writes within the process, and
  replace it atomically.
- Keep contract binaries in ignored local storage.
- Create, edit, and delete Budget Items with a fixed category.
- Record the already-paid contract deposit when creating a Budget Item.
- Update cumulative paid amounts by editing, or mark the remaining balance as
  fully paid from the list.
- Derive Dashboard summaries from local Wedding data.
- Store the vendor name and optional contract file directly on each Budget
  Item; do not expose separate Vendors or Documents management areas.
- Preserve old Vendors and Documents URLs as redirects to Budget Ledger.
- Add focused persistence, invariant, application, and Route Handler tests.

Out of scope:

- Cloud sync, multi-process write coordination, authentication, multiple
  households, and multiple weddings.
- Recurring payments, bank imports, and notifications.
- Replacing or deleting the retained future/reference PostgreSQL artifacts.

## Acceptance Criteria

- Every current Wedding page loads with no PostgreSQL or environment setup.
- The first mutation creates `apps/web/storage/local/wedding.json`.
- Concurrent in-process mutations do not lose previously completed writes.
- A malformed file fails clearly instead of exposing partial data.
- A Budget Item's paid amount cannot exceed its contracted amount.
- Remaining amounts are derived from contracted and cumulative paid amounts.
- The Dashboard shows local schedule and financial data.
- Contract download reads only from the constrained local contract directory.

## Verification

- `pnpm --filter @repo/validator test`
- `pnpm --filter @repo/repositories test`
- `pnpm --filter web test`
- `pnpm typecheck`
- `pnpm harness:check`
- `pnpm verify:build`
- Manual checks of the Wedding pages on port 3001.

## Verification Result (2026-09-07)

- `pnpm harness:check`: passed, 35 tests across 11 files.
- `pnpm build`: passed without the previous contract tracing warning.
- Isolated production browser check: desktop and 390px mobile routes loaded;
  Budget Item create, edit, full payment, delete, and contract upload/download
  passed without page errors or horizontal overflow.
- Isolated HTTP checks: Household Ledger, Calendar, Wedding Plan, and Budget
  create/update/read/delete passed, including persistence across server restart.
- Found and fixed stale Wedding HTML caused by build-time prerendering. All
  three Wedding data pages now render per request. The regression check in
  `scripts/smoke/wedding-dashboard.mjs` failed before and passed after the fix.
  Run it only against an isolated app with disposable storage:
  `node scripts/smoke/wedding-dashboard.mjs http://127.0.0.1:3107`.

## Decision History

- 2026-09-02: Wedding's primary value is preparation schedule, money already
  paid, and remaining balances still due.
- 2026-09-02: Wedding is local-only for now, like Household Ledger and
  Household Calendar. PostgreSQL is not part of the runtime path.
- 2026-09-02: Related Wedding metadata shares one aggregate file so references
  and financial invariants can be changed in one serialized atomic write.
- 2026-09-02: A vendor is currently just a Budget Item attribute, and a document
  is its optional contract file. Separate Vendors and Documents domains would
  add navigation and input duplication without adding product value.
- 2026-09-04: A Budget Item stores its cumulative paid amount. Initial input is
  the already-paid contract deposit; later partial payments are handled by
  editing, while a list action marks the full remaining balance as paid.
