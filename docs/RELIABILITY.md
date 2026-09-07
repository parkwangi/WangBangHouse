# Reliability

## Local Feedback Loops

- `pnpm docs:check`: validates required harness docs and markdown links.
- `pnpm lint`: runs workspace lint.
- `pnpm typecheck`: runs workspace TypeScript checks.
- `pnpm test`: runs workspace tests.
- `pnpm verify`: runs docs, lint, typecheck, and tests.
- `pnpm verify:build`: runs the production build.
- `pnpm harness:check`: alias for full harness verification.

## Runtime Dependencies

The Household Ledger, Household Calendar, and Wedding areas require only a
writable `apps/web/storage/local` directory. Their initial JSON files and
Wedding contract directory are created on the first write. No database or
environment setup is required for these product flows.

PostgreSQL migrations and development scripts remain in the repository for
future server-backed work, but they are outside the current runtime path.

## Agent Verification Expectations

Agents should report:

- Commands run.
- Commands skipped and why.
- Any failing command with the relevant error.
- Manual checks performed for UI flows.
- Whether `pnpm verify:build` was run separately for production-build-sensitive changes.

## Known Gaps

`scripts/smoke/wedding-dashboard.mjs` verifies that a newly saved schedule
appears in both the API and Dashboard HTML. Run it only against an isolated
production app with disposable local storage, passing the loopback URL as its
first argument. It creates and deletes one test schedule.

- No checked-in browser automation for route smoke tests.
- No local observability stack for agent-readable logs, metrics, or traces.
- No structure test yet for package dependency direction.
- File-backed data has no built-in backup, cross-device synchronization, or
  coordination across multiple server processes.
