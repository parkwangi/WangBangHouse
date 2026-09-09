# Fixed wedding date and removal of Wedding Settings

## Goal

Use 2027-05-29 as the fixed wedding date. Remove Wedding Settings and target
budget comparisons while retaining actual contracted, paid, and remaining totals.

## Scope

- Remove Settings navigation, form, mutation API, and unused package contracts.
- Return the fixed wedding date and Korean-calendar D-day in the Dashboard.
- Read legacy Wedding files without using their retired settings; preserve
  schedules, Budget Items, and contracts through subsequent writes.
- Update current product and architecture documentation. Historical execution
  plans and SQL migrations remain historical records.

## Verification

- Test Korean midnight, wedding day, and the day after the wedding.
- Test legacy-file compatibility and preservation of active Wedding data.
- Run `pnpm harness:check` and check Dashboard and retired routes locally.

## Progress

- Completed implementation and updated current documentation.
- `pnpm harness:check`: docs and both lint passes succeeded; typecheck first
  encountered stale Next.js generated imports for deleted routes.
- `pnpm build`: passed and regenerated route types.
- `pnpm typecheck`: passed after regeneration.
- `pnpm test -- --run`: passed (41 tests).
- Read-only checks against the development server passed: Dashboard API/HTML
  show the fixed date and D-day, no target-budget UI or Settings links remain,
  and both retired Settings routes return 404.
- Visual browser inspection was not available in this session.
