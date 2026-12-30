# Household Ledger MVP

## Purpose

The Household Ledger records one household's general income and expenses.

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

## Categories and payment methods

Each ledger keeps its own expense categories, income categories and payment
methods across all months. The item manager adds, renames and removes choices.
Renaming updates matching entries in the same group across months. Removing
a choice preserves historical labels. Editing other fields on a historical
entry leaves the removed choice out of the active list.

An entry requires a category. Its payment method is optional. Both fields
support adding a new choice during entry. Legacy files initialize their lists
from built-in choices and existing entries on first write. Personal choices
stay in the corresponding encrypted ledger and require its active session.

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
serverless deployment.

## Ledger selection and privacy

The shared ledger lives at `/ledger/shared`. Redirect `/ledger` bookmarks
with a valid month to the same period. Preserve the original shared JSON.
The shared limit is the sum of shared costs in the current budget.

The two fixed personal routes, `/ledger/wang` and `/ledger/yena`, use
the same calendar and entry editor. Map them to the first and second
allowances respectively, even after a display name or color change.
Keep entries, categories, totals and passwords isolated. Require a password
of 8 to 128 characters on first setup and on unlock. Lock manually, after
five idle minutes or when leaving the page. See [security](../SECURITY.md).
