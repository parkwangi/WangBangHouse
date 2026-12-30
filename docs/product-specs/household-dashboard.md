# Household Home Dashboard

The home page at `/` shows shared finances and upcoming schedules side by side
on wide screens. On narrow screens, the budget appears first. Shortcuts below
the cards open the shared ledger and the two password-protected ledgers.
Personal balances and entries stay off the home page.

## Shared budget

Use the current month in Asia/Seoul. Show shared income and expenses for the
whole month, including future-dated entries. Subtract shared expenses from the
current shared spending limit to show the remaining budget or the amount over
budget. Link to `/settings/budget` for changes.

If the budget is missing or unreadable, keep showing available ledger totals.
If the ledger fails to load, show an error in the card and keep schedules and
shortcuts available.

## Upcoming schedules

Show up to three ongoing or upcoming items in date and start-time order.
Include multi-day items once, even across month and year boundaries. Exclude
items past their end date or whose end time has passed on the last day.
Items without an end time remain visible through the end of their final day.

Use the shared calendar owner labels and colors. Open the selected date with
`/calendar?date=YYYY-MM-DD`, using today for ongoing items. Distinguish an empty
schedule from a failed calendar read.

## Data sources

The server page calls `getLedgerPageData`, `getBudget`, and
`getUpcomingSchedules` through application modules. The dashboard has no
separate storage file.
