# Household-only navigation

Keep the ledger and calendar as the two destinations. Remove retired pages,
handlers, feature packages, tests, and documentation. Remove SQL files,
tooling and configuration. Preserve local JSON files. Update Node, pnpm and
workspace dependencies to stable releases. Verify the remaining pages and
APIs, check that removed URLs return 404, and run the harness and build.

Align configuration packages, workspace commands, shared testing, commit hooks
and contributor guidance with mms-frontend. Keep product data and deployment
settings specific to this household.

## Outcome

The two remaining pages and their APIs returned HTTP 200. The root redirected
to the ledger and retired endpoints returned 404. All 16 tests, workspace lint,
type checks and the production build passed. The holiday regression test
covers both edges of the lunar holiday after the date library upgrade.
