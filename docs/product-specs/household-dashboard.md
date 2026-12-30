# Household Home Dashboard MVP

Status: shared monthly totals, budget usage and shortcuts are live. The schedule sections below are planned.

## Purpose

Let the household open one home screen to see this month's income and expenses,
today's appointments, and the next seven days of everyday plans.

## First Scope

| Section         | Content                                                                                    | Destination                                           |
| --------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| This month      | Income, expenses, and their difference for the current Korean month                        | Household Ledger for that month                       |
| Today           | Up to five Household Schedule Items with time, title, and category; show total count       | Household Calendar for today                          |
| Next seven days | Up to five items from tomorrow through seven days after today, inclusive; show total count | Household Calendar for the selected item's month/date |
| Shortcuts       | Household Ledger and Household Calendar                                                    | Existing feature pages                                |

This month's difference is income minus expenses recorded in that month. It is
not a bank balance, total assets, or a carried-forward balance. The summary uses
all recorded entries in the month, including any future-dated entries, matching
the existing Household Ledger summary.

Schedule lists sort by date, all-day items before timed items, then start time
and ID for a stable tie-break. Past times remain in Today's list: there is no
completion model and an elapsed start time does not mean an appointment ended.
The two lists do not duplicate today's items.

## Date and Navigation Rules

- The current date and month use Asia/Seoul regardless of server time zone.
- The seven-day range crosses month and year boundaries without dropping items.
- Both desktop and mobile Home entries open `/`. Never show personal totals on this page.
- Calendar links must select the intended date, not merely open its month.
  Add a validated date query parameter to the Calendar page if needed.
- Pages refresh from saved data after returning from edits. Do not prerender
  mutable local summaries at build time.

## Data Sources

Use the existing application reads `getLedgerPageData(month)` and
`getCalendarPageData(month)`, composed behind a household dashboard application
module. Fetch every month intersecting the schedule window and filter by the
date range. Server rendering must not call the app's own API over HTTP.

Keep any new response contract in `packages/api`, boundary inputs in
`packages/validator`. This home does not need a new storage file or duplicate saved totals.
Holiday API access is unnecessary for these schedule lists.

## States and Acceptance Criteria

- No ledger entries: show zero monthly totals and a link to start recording.
- No schedules: explain that there are no items in the relevant date window
  and link to the calendar.
- A storage failure in one area shows a localized error and retry control for
  that section while the other area remains available. Never label a failed
  read as an empty list or zero balance.
- If either month needed for a schedule window fails, mark that window
  unavailable instead of presenting an incomplete list as complete.
- Loading placeholders distinguish pending data from an empty result.
- Desktop and 390px mobile views have no horizontal page overflow; every
  navigation and retry control is keyboard accessible.
- CRUD in the existing ledger/calendar remains the only way to edit data.

## Deferred

Spending charts,
previous-month comparisons, assets, bank imports, recurring items, notifications,
synchronization, and authentication are outside this MVP.

## Verification for Implementation

- Tests for Korean midnight, month/year transitions, seven-day filtering,
  sorting, limits/counts, empty data, and independent storage failures.
- `pnpm harness:check` and `pnpm build`.
- Isolated production browser checks: links select the intended month/date,
  edits appear on return, and desktop/mobile navigation works.
