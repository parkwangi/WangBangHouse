# Wedding Planning MVP

## Purpose

WangBangHouse is a private platform for one household. The Wedding area helps
that household track its one wedding's preparation information in one place.

## Product Scope

- The application serves one household and one wedding.
- Accounts, authentication, authorization, and multi-household support are out
  of scope.
- Wedding-wide settings store the wedding date, venue, and target budget.

The Wedding area's primary value is helping the household manage dated wedding
preparation and financial obligations: what has already been paid, what remains
due, and when the remaining balance is expected. Vendor and contract details
belong directly to each Budget Item rather than separate management areas.

The first implementation is local-only. All Wedding metadata is kept in one
ignored, validated JSON file, and uploaded contract binaries stay in local
storage. No PostgreSQL setup is required.

## Product Areas

### Dashboard

The dashboard summarizes wedding preparation, including D-day information and budget progress derived from saved data.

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
