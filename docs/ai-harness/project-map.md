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
| Vendors            | `apps/web/src/app/(main)/wedding/vendors`   | `apps/web/src/app/(server)/api/wedding/vendors`   | `apps/web/src/application/wedding/vendors.ts`    | `packages/repositories/src/wedding/vendors`    | `packages/api/src/wedding/vendors`    |
| Documents          | `apps/web/src/app/(main)/wedding/documents` | `apps/web/src/app/(server)/api/wedding/documents` | `apps/web/src/application/wedding/documents.ts`  | `packages/repositories/src/wedding/documents`  | `packages/api/src/wedding/documents`  |

The Korean public-holiday integration is isolated in
`apps/web/src/adapters/kasi/get-korean-holidays.ts`.

## Shared UI

- Components live in `packages/ui/src/components`.
- Utilities live in `packages/ui/src/lib`.
- Global shared styles live in `packages/ui/src/styles`.
- App global styles live in `apps/web/src/app/globals.css`.

## Database

- Migrations live in `database/migrations`.
- Migration runner: `scripts/db/migrate.mjs`.
- Development seed: `scripts/db/seed-dev.mjs`.

When a database column or table changes, update the related domain schema/type,
application query, repository SQL, Route Handler behavior, and UI assumptions
together.

## Local Storage

The Household Ledger and Household Calendar store ignored development data at
`apps/web/storage/local/household-ledger.json` and
`apps/web/storage/local/household-calendar.json`. Their repository modules
validate the complete file on read, serialize writes within the process, and
replace files atomically.

## Common Change Paths

### Add a field to a wedding entity

1. Add an append-only migration in `database/migrations`.
2. Update the relevant `packages/validator/src/wedding/*` input contract and `packages/api/src/wedding/*/schema.ts` response model.
3. Update the related `types.ts` or inferred types if needed.
4. Update server SQL in `packages/repositories/src/wedding/*`.
5. Update the application query and API route parsing/serialization if needed.
6. Update client API and query helpers if the response shape changes.
7. Update the page and form components.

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
