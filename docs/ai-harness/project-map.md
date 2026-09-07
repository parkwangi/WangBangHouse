# Project Map

This map is for AI agents and contributors who need to find the right place to make a change quickly.

## Feature Areas

| Area               | UI                                          | Route handlers                                    | Application module                               | Persistence                                    | Shared contract                       |
| ------------------ | ------------------------------------------- | ------------------------------------------------- | ------------------------------------------------ | ---------------------------------------------- | ------------------------------------- |
| Household Ledger   | `apps/web/src/app/(main)/ledger`            | `apps/web/src/app/(server)/api/ledger`            | `apps/web/src/application/household/ledger.ts`   | `packages/repositories/src/household/ledger`   | `packages/api/src/household/ledger`   |
| Household Calendar | `apps/web/src/app/(main)/calendar`          | `apps/web/src/app/(server)/api/calendar`          | `apps/web/src/application/household/calendar.ts` | `packages/repositories/src/household/calendar` | `packages/api/src/household/calendar` |
| Dashboard          | `apps/web/src/app/(main)/wedding/dashboard` | `apps/web/src/app/(server)/api/wedding/dashboard` | `apps/web/src/application/wedding/dashboard.ts`  | `packages/repositories/src/wedding/dashboard`  | `packages/api/src/wedding/dashboard`  |
| Plan               | `apps/web/src/app/(main)/wedding/plan`      | `apps/web/src/app/(server)/api/wedding/plan`      | `apps/web/src/application/wedding/plan.ts`       | `packages/repositories/src/wedding/plan`       | `packages/api/src/wedding/plan`       |
| Budget Ledger      | `apps/web/src/app/(main)/wedding/budget`    | `apps/web/src/app/(server)/api/wedding/budget`    | `apps/web/src/application/wedding/budget.ts`     | `packages/repositories/src/wedding/budget`     | `packages/api/src/wedding/budget`     |

The Korean public-holiday integration is isolated in
`apps/web/src/adapters/kasi/get-korean-holidays.ts`.

Wedding Settings live in `/settings`, with `/api/wedding/settings` as the
browser transport, `apps/web/src/application/wedding/settings.ts` as the
application entry point, and `packages/repositories/src/wedding/settings`
sharing the Wedding file aggregate. Request contracts are in
`packages/validator/src/wedding/settings`; response contracts and the API class
are in `packages/api/src/wedding/settings`.

## Shared UI

- Components live in `packages/ui/src/components`.
- Utilities live in `packages/ui/src/lib`.
- Global shared styles live in `packages/ui/src/styles`.
- App global styles live in `apps/web/src/app/globals.css`.

## Database (Future/Reference)

- Migrations live in `database/migrations`.
- Migration runner: `scripts/db/migrate.mjs`.
- Development seed: `scripts/db/seed-dev.mjs`.

Current Household and Wedding product flows do not use these database files.
If a future server-backed adapter is introduced, keep migrations append-only.

## Local Storage

The Household Ledger and Household Calendar store ignored local data at
`apps/web/storage/local/household-ledger.json` and
`apps/web/storage/local/household-calendar.json`. Their repository modules
validate the complete file on read, serialize writes within the process, and
replace files atomically.

Wedding stores schedule and Budget Ledger data together at
`apps/web/storage/local/wedding.json`; Budget Item contract binaries live under
`apps/web/storage/local/wedding-contracts`. The shared Wedding repository
validates the complete aggregate, serializes writes, and atomically replaces
the JSON file.

## Common Change Paths

### Add a field to a wedding entity

1. Update the relevant `packages/validator/src/wedding/*` input contract and `packages/api/src/wedding/*/schema.ts` response model.
2. Update the related `types.ts` or inferred types if needed.
3. Update the file-backed aggregate and domain repository in `packages/repositories/src/wedding/*`.
4. Update the application query and API route parsing/serialization if needed.
5. Update client API and query helpers if the response shape changes.
6. Update the page and form components.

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
