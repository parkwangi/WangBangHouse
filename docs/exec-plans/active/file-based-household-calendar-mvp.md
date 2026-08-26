# File-based Household Calendar MVP

Status: implementation complete; awaiting user review before archival.

## Verification Result

- Repository tests: 8 passed across 3 files.
- Web tests: 12 passed across 4 files.
- Typecheck, ESLint, and Oxlint passed.
- Production build passed; the pre-existing Wedding contract file tracing
  warning remains.
- Manual read-only check: `/calendar` and `/api/calendar?month=2026-08`
  returned HTTP 200 with the expected empty state and default categories.
- The read-only checks did not create `household-calendar.json`.

## Goal

Deliver a general household schedule calendar that runs locally without a
database. A user can review one month and create, edit, and delete dated
schedule items.

## Scope

In scope:

- `/calendar` monthly calendar and selected-day schedule list.
- Schedule date, optional start/end time, category, title, and optional memo.
- Common category options plus categories learned from saved schedule items.
- JSON persistence under ignored local storage with atomic replacement.
- Shared validator and API contracts, Route Handler, application module, and
  focused tests.
- Desktop and mobile navigation.

Out of scope:

- Repeating schedules, reminders, notifications, multi-day ranges, attendees,
  external calendar sync, and PostgreSQL.
- Wedding Plan migration or integration.

## Acceptance Criteria

- `/calendar` opens without environment setup or a database.
- The current Korean month and date are selected by default.
- The user can navigate months and select a date.
- Schedule items can be created, edited, and deleted.
- Items appear on the calendar and in the selected-day detail panel.
- Invalid storage data produces a readable error without overwriting the file.

## Verification

- `pnpm --filter @repo/repositories test`
- `pnpm --filter web test`
- `pnpm harness:check`
- Manual read-only checks of `/calendar` and `/api/calendar`.

## Decision Log

- 2026-08-26: The Household Calendar is a general household feature, separate
  from the Wedding Plan.
- 2026-08-26: The first Schedule Item is single-day and may have an optional
  start and end time. Repetition and reminders remain outside the MVP.
