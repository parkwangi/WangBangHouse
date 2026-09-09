# Quality Score

This file tracks agent-readable quality risks. Keep entries short and update them when a change materially improves or worsens an area.

| Area             | Status     | Notes                                                                                                                          |
| ---------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Architecture map | Good       | Core package boundaries are documented, and app-to-repository imports are lint-restricted.                                     |
| Product language | Good       | Domain terms are centralized in `CONTEXT.md`.                                                                                  |
| Test coverage    | Fair       | Household Ledger and Calendar file persistence plus core Wedding orchestration have focused tests; broader coverage is sparse. |
| DB workflow      | Fair       | Migrations and seed scripts exist; generated schema reference should be refreshed after DB changes.                            |
| UI verification  | Needs work | No browser automation harness is currently checked in.                                                                         |
| Docs freshness   | Fair       | `pnpm docs:check` verifies required docs and local markdown links.                                                             |

## Improvement Queue

- Wedding Budget contracts, fixed-date D-day, and legacy-file compatibility have
  focused tests; extend coverage
  to the remaining shared contracts and Wedding Plan/contract-file workflows.
- Add browser-level smoke checks for key wedding routes.
- Generate `docs/generated/db-schema.md` from migrations instead of maintaining it manually.
