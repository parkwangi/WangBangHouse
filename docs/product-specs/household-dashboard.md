# Household Home Dashboard MVP

Status: scope defined for the next implementation; not implemented yet.

## Purpose

Let the household open one home screen to see this month's income and expenses,
today's appointments, and the next seven days of everyday plans.
This is the household home, separate from the Wedding Dashboard.

## First Scope

| Section         | Content                                                                                    | Destination                                           |
| --------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| This month      | Income, expenses, and their difference for the current Korean month                        | Household Ledger for that month                       |
| Today           | Up to five Household Schedule Items with time, title, and category; show total count       | Household Calendar for today                          |
| Next seven days | Up to five items from tomorrow through seven days after today, inclusive; show total count | Household Calendar for the selected item's month/date |
| Shortcuts       | Household Ledger, Household Calendar, Wedding Dashboard, and Settings                      | Existing feature pages                                |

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
- When implemented, `/` will render this home instead of redirecting to
  `/ledger`. The mobile Home entry will point to `/`, while the existing
  `/wedding/dashboard` remains the Wedding summary.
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
`packages/validator`, and client query helpers in `packages/query-kit` if
needed. This home does not need a new storage file or duplicate saved totals.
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

Wedding summary cards and combined household/Wedding totals, spending charts,
previous-month comparisons, assets, bank imports, recurring items, notifications,
archive management, synchronization, and authentication are outside this MVP.
Wedding Budget values must not be added to Household Ledger totals; the same
purchase may already have been recorded there as a household expense.

## Verification for Implementation

- Tests for Korean midnight, month/year transitions, seven-day filtering,
  sorting, limits/counts, empty data, and independent storage failures.
- `pnpm harness:check` and `pnpm build`.
- Isolated production browser checks: links select the intended month/date,
  edits appear on return, and desktop/mobile navigation works.

## Scope Decision

2026-09-07: The user authorized verifying the Wedding core, implementing Wedding
Settings, then defining the household dashboard scope in that order. The default
scope is ledger summary plus household schedules; no separate preference was
received in response to the optional scope question. Building this dashboard is
the next task, not part of the completed settings implementation.
