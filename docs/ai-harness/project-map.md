# Project Map

This map is for AI agents and contributors who need to find the right place to make a change quickly.

## Feature Areas

| Area               | UI                                         | Route handlers                                 | Application module                                     | Persistence                                             | Shared contract                       |
| ------------------ | ------------------------------------------ | ---------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------- | ------------------------------------- |
| Household Budget   | `apps/web/src/app/(main)/settings/budget`  | `apps/web/src/app/(server)/api/budget`         | `apps/web/src/application/household/budget.ts`         | `packages/repositories/src/household/budget`            | `packages/api/src/household/budget`   |
| Household Ledger   | `apps/web/src/app/(main)/ledger`           | `apps/web/src/app/(server)/api/ledger`         | `apps/web/src/application/household/ledger.ts`         | `packages/repositories/src/household/ledger`            | `packages/api/src/household/ledger`   |
| Personal ledgers   | `apps/web/src/app/(main)/ledger/[owner]`   | `apps/web/src/app/(server)/api/ledger/[owner]` | `apps/web/src/application/household/private-ledger.ts` | `packages/repositories/src/household/ledger/private.ts` | `packages/api/src/household/ledger`   |
| Basic settings     | `apps/web/src/app/(main)/settings/general` | `apps/web/src/app/(server)/api/settings`       | `apps/web/src/application/household/settings.ts`       | `packages/repositories/src/household/settings`          | `packages/api/src/household/settings` |
| Household Calendar | `apps/web/src/app/(main)/calendar`         | `apps/web/src/app/(server)/api/calendar`       | `apps/web/src/application/household/calendar.ts`       | `packages/repositories/src/household/calendar`          | `packages/api/src/household/calendar` |

The Korean public-holiday integration is isolated in
`apps/web/src/adapters/kasi/get-korean-holidays.ts`.

## Shared UI

- Components live in `packages/ui/src/components`.
- Utilities live in `packages/ui/src/lib`.
- Global shared styles live in `packages/ui/src/styles`.
- App global styles live in `apps/web/src/app/globals.css`.

## Local Storage

The Household Ledger and Household Calendar store ignored local data at
`apps/web/storage/local/household-ledger.json` and
`apps/web/storage/local/household-calendar.json`. Their repository modules
validate the complete file on read, serialize writes within the process, and
replace files atomically.

## Common Change Paths

### Add a new shared UI component

1. Check `packages/ui/src/components` for an existing primitive.
2. Add the component under `packages/ui/src/components`.
3. Export it through the package export pattern in `packages/ui/package.json` only if a new export shape is needed.
4. Use semantic tokens and existing variants.

### Add a new app page

1. Add the route under `apps/web/src/app`.
2. Load server-rendered data through `apps/web/src/application`; do not call the app's own Route Handlers over HTTP.
3. Keep reusable primitives in `packages/ui`; keep feature-specific components near the route.
4. Add query helpers when client-side fetching or caching is needed.
