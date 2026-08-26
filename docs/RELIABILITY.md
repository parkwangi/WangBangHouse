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

The Household Ledger and Household Calendar require only a writable
`apps/web/storage/local` directory. Their initial JSON files are created on the
first write.

Local DB-backed Wedding flows require PostgreSQL from `docker-compose.yml`.

Setup:

1. `cp .env.example .env`
2. `docker compose up -d`
3. `cp apps/web/.env.example apps/web/.env.local`
4. `pnpm db:setup`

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
