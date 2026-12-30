# WangBangHouse

Private household ledger and calendar.

## Development

Use Node.js 26.15.1 and pnpm 12.31.0.

```bash
nvm install
nvm use
npm install --global pnpm@12.31.0
pnpm install --frozen-lockfile
pnpm dev
```

## Workspace

The Next.js app lives in `apps/web`. Reusable code lives in `packages/`
and shared tooling lives in `configs/`. Keep shared versions in the pnpm
catalog. Use `pnpm check:types --filter=web`, `pnpm test --filter=web`,
`pnpm harness:check` and `pnpm build`. See the [contributor guides](docs/index.md).

## Local storage

Open `/ledger` or `/calendar`. The server creates each file on first save.

- `apps/web/storage/local/household-budget.json` (Settings → Monthly budget)
- `apps/web/storage/local/household-ledger.json`
- `apps/web/storage/local/household-calendar.json`

These files are ignored by Git. Back them up separately. Use one server process
per storage directory. The calendar uses built-in holidays when the optional
`KASI_SPECIAL_DAY_SERVICE_KEY` is unavailable.
