# Wedding Planning MVP

## Purpose

WangBangHouse is a private platform for one household. The Wedding area helps
that household track its one wedding's preparation information in one place.

## Product Scope

- The application serves one household and one wedding.
- Accounts, authentication, authorization, and multi-household support are out
  of scope.
- Wedding-wide settings store the wedding date, venue, and target budget.

## Product Areas

### Dashboard

The dashboard summarizes wedding preparation, including D-day information and budget progress derived from saved data.

### Plan

The plan is a calendar for dated wedding preparation schedule items.

Use "wedding schedule item" for a dated entry. Avoid describing this area as a task board or project plan.

### Budget Ledger

The budget ledger tracks estimated and contracted purchases, their expected
payment installments, actual payments, and remaining amounts.

### Vendors

Vendors stores wedding vendor records used during preparation.

### Documents

Documents stores wedding-related document records and supporting metadata. A
document may be general or linked to one schedule item, vendor, budget item, or
payment.

## Acceptance Pattern

Product changes should define:

- The affected product area.
- The user-visible behavior.
- Empty, loading, error, and saved states when relevant.
- The data contract that must remain stable.
