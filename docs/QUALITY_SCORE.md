# Quality Score

This file tracks agent-readable quality risks. Keep entries short and update them when a change materially improves or worsens an area.

| Area             | Status     | Notes                                                                                          |
| ---------------- | ---------- | ---------------------------------------------------------------------------------------------- |
| Architecture map | Good       | Core package boundaries are documented, and app-to-repository imports are lint-restricted.     |
| Product language | Good       | Domain terms are centralized in `CONTEXT.md`.                                                  |
| Test coverage    | Fair       | Household Ledger and Calendar file persistence have focused tests; broader coverage is sparse. |
| UI verification  | Needs work | No browser automation harness is currently checked in.                                         |
| Docs freshness   | Fair       | `pnpm docs:check` verifies required docs and local markdown links.                             |

## Improvement Queue

- Add browser smoke checks for the ledger and calendar.
