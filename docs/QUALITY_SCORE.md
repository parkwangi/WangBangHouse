# Quality Score

This file tracks agent-readable quality risks. Keep entries short and update them when a change materially improves or worsens an area.

| Area             | Status     | Notes                                                                                               |
| ---------------- | ---------- | --------------------------------------------------------------------------------------------------- |
| Architecture map | Good       | Core package boundaries are documented in `ARCHITECTURE.md`.                                        |
| Product language | Good       | Domain terms are centralized in `CONTEXT.md`.                                                       |
| Test coverage    | Needs work | Package test commands exist, but focused tests are sparse.                                          |
| DB workflow      | Fair       | Migrations and seed scripts exist; generated schema reference should be refreshed after DB changes. |
| UI verification  | Needs work | No browser automation harness is currently checked in.                                              |
| Docs freshness   | Fair       | `pnpm docs:check` verifies required docs and local markdown links.                                  |

## Improvement Queue

- Add focused tests for shared domain logic in `packages/api`.
- Add browser-level smoke checks for key wedding routes.
- Generate `docs/generated/db-schema.md` from migrations instead of maintaining it manually.
- Add architecture boundary checks for disallowed package imports.
