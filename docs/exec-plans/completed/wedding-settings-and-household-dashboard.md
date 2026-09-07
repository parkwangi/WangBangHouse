# Wedding Settings and Household Dashboard Scope

Status: completed (2026-09-07).

## Goal

Verify and commit the local Wedding core, then let the household save its
wedding date, venue, and target budget and see them on the Wedding Dashboard.
Finally record a concrete first scope for the general household dashboard.

## Scope

In scope:

- Production build and isolated runtime checks of the existing core.
- Fix correctness issues uncovered by those checks, then commit the core.
- Wedding Settings in `/settings`, using the existing local Wedding aggregate.
- Wedding date D-day and contracted amount versus target budget on Dashboard.
- Focused validation, persistence, API, and runtime checks.
- A product spec for the household dashboard; implementation is a later task.

Out of scope: cloud storage, authentication, notifications, archive management,
and household dashboard implementation.

## Acceptance Criteria

- Existing local data remains readable and unchanged by smoke-test fixtures.
- Wedding pages show current saved data in production.
- Settings can be saved, edited, cleared, and survive a server restart.
- Invalid dates and non-positive/fractional target budgets fail validation.
- Missing settings produce a useful empty state, never an invented date/budget.
- Budget progress is contracted amount / target budget; over-budget values are
  visible and payment progress stays separate.
- Household dashboard scope identifies source data, date boundaries, empty and
  error states, and deferred functionality.

## Verification

- `pnpm harness:check`
- `pnpm build`
- Isolated HTTP and browser smoke checks when browser tooling is available.

## Progress

- Baseline harness check passed: 35 tests across 11 files.
- Baseline production build compiled successfully.
- Fixed Wedding prerendering: the stale-dashboard HTTP repro now passes.
- Core harness (35 tests), production build, browser budget flow and responsive
  route checks, and four-domain persistence across restart all passed.
- Core committed as `2ced9bc`.
- Settings contract, API, persistence, form, and Dashboard integration added.
- Typecheck, focused tests (58 total), lint, and production build passed.
- Final `pnpm harness:check` passed with 58 tests across 13 files; final
  `pnpm build` passed after the shared Progress lint correction.
- Isolated production browser checks passed: validation, settings save/edit,
  125% over-budget display, desktop/mobile layout, persistence across restart,
  clearing settings, and corrupt-file error without overwrite.
- Household dashboard scope recorded in
  `docs/product-specs/household-dashboard.md`: monthly ledger summary, today's
  schedules, next seven days, feature links, date boundaries, independent error
  states, and implementation acceptance criteria. Implementation is deferred.
