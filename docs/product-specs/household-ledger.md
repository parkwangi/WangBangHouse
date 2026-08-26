# Household Ledger MVP

## Purpose

The Household Ledger records one household's general income and expenses. It is
separate from the Wedding Budget Ledger, which tracks estimated, contracted,
and paid wedding purchases.

## Product Scope

- The ledger belongs to the one household represented by the application.
- A Ledger Entry is either income or an expense; its amount is always positive.
- The entry type determines whether the amount adds to or subtracts from the
  monthly balance.
- The first persistence implementation is local-only and file-backed.

## Ledger Entry

Each Ledger Entry records:

- Type: income or expense.
- Occurred date.
- Category.
- Title.
- Positive whole-won amount.
- Optional memo.

Entries can be created, edited, and deleted. Transfers, recurring entries,
assets, liabilities, and imported bank transactions are outside the first MVP.

Categories are selected from common income and expense options. A user can enter
a new category when the defaults do not fit; once an entry uses that category,
it remains available in the category list across months.

## Monthly View

The page opens to the current Korean calendar month. The user can move to an
adjacent month and sees:

- A monthly calendar by default, with each day's income and expense totals.
- The selected date's totals and entries in a full-width table below the
  calendar on desktop, with a card fallback on mobile.
- A secondary list view with all entries, newest occurred date first, using the
  same sortable columns as the selected-date table.
- Total income.
- Total expenses.
- Balance, derived as income minus expenses.

Creating an entry from the monthly view defaults its occurred date to the
currently selected calendar date.

## States

- Empty: explain how to add the first entry.
- Saved: refresh the selected month from local storage after a mutation.
- Invalid input: show field-level validation messages.
- Storage error: preserve the existing file and show a readable setup error.

## Persistence Limits

File-backed storage is for local use on one computer. It does not provide
cross-device access, multi-process coordination, remote backup, or durable
serverless deployment. A later PostgreSQL adapter may replace it behind the
repository module without changing the page contract.
