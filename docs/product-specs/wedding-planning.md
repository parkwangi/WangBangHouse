# Wedding Planning MVP

## Purpose

WangBangHouse is a private platform for one household. The Wedding area helps
that household track its one wedding's preparation information in one place.

## Product Scope

- The application serves one household and one wedding.
- Accounts, authentication, authorization, and multi-household support are out
  of scope.
- Wedding-wide settings store the wedding date, venue, and target budget.

### Wedding Settings

`/settings` lets the household save its wedding date, venue, and target budget.
Each value is optional and can be cleared by saving an empty field. A target
budget, when set, is a positive whole-won amount. Settings share `wedding.json`
with schedules and Budget Items; old files without settings remain readable.

Save failures preserve the entered values and show a retryable message. If the
stored file cannot be read, the page shows an error instead of an empty editable
form that might overwrite existing data.

The Wedding area's primary value is helping the household manage dated wedding
preparation and financial obligations: what has already been paid, what remains
due, and when the remaining balance is expected. Vendor and contract details
belong directly to each Budget Item rather than separate management areas.

The first implementation is local-only. All Wedding metadata is kept in one
ignored, validated JSON file, and uploaded contract binaries stay in local
storage. No PostgreSQL setup is required.

## Product Areas

### Dashboard

The dashboard summarizes wedding preparation, including the wedding date,
venue, and D-day based on the current calendar date in Asia/Seoul. The wedding
day shows D-Day; past dates show D+N. Missing dates show a link to Settings.

Budget progress compares total contracted amount with the target budget, not
with the amount paid. Percentages above 100% and the amount over budget remain
visible, while the visual bar stops at 100%. Without a target budget, no ratio
is calculated. Contracted, paid, and remaining amounts are shown separately.

Wedding data pages render per request so local changes and D-day do not become
stuck at build-time values.

### Plan

The plan is a calendar for dated wedding preparation schedule items.

Use "wedding schedule item" for a dated entry. Avoid describing this area as a task board or project plan.

### Budget Ledger

The budget ledger tracks contracted purchases, the amount already paid, and the
remaining balance.

- A Budget Item has one fixed category, a contracted amount, the cumulative
  paid amount, and an optional remaining-balance due date.
- The initial paid amount normally represents the contract deposit that was
  already paid when the item was registered.
- Later partial payments are reflected by editing the paid amount; no separate
  payment history is recorded.
- The list can mark an item as fully paid, which sets the paid amount to the
  contracted amount and the remaining balance to zero.
- The vendor name and optional contract file belong directly to the Budget
  Item.

## Acceptance Pattern

Product changes should define:

- The affected product area.
- The user-visible behavior.
- Empty, loading, error, and saved states when relevant.
- The data contract that must remain stable.
