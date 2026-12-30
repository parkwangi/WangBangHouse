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

The ledger and calendar create JSON files on first write under the writable
`apps/web/storage/local` directory. Both run without environment setup.

## Agent Verification Expectations

Agents should report:

- Commands run.
- Commands skipped and why.
- Any failing command with the relevant error.
- Manual checks performed for UI flows.
- Whether `pnpm verify:build` was run separately for production-build-sensitive changes.

## Known Gaps

- No checked-in browser automation for route smoke tests.
- No local observability stack for agent-readable logs, metrics, or traces.
- No structure test yet for package dependency direction.
- File-backed data has no built-in backup, cross-device synchronization, or
  coordination across multiple server processes.
