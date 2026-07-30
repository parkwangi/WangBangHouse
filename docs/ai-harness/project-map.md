# Project Map

This map is for AI agents and contributors who need to find the right place to make a change quickly.

## Feature Areas

| Area          | UI                                   | Route handlers                           | Server data                             | Shared contract                      | Query helpers                                 |
| ------------- | ------------------------------------ | ---------------------------------------- | --------------------------------------- | ------------------------------------ | --------------------------------------------- |
| Dashboard     | `apps/web/src/app/wedding/dashboard` | `apps/web/src/app/api/wedding/dashboard` | `apps/web/src/server/wedding/dashboard` | `packages/api/src/wedding/dashboard` | `packages/query-kit/src/queries/dashboard.ts` |
| Plan          | `apps/web/src/app/wedding/plan`      | `apps/web/src/app/api/wedding/plan`      | `apps/web/src/server/wedding/plan`      | `packages/api/src/wedding/plan`      | `packages/query-kit/src/queries/plan.ts`      |
| Budget Ledger | `apps/web/src/app/wedding/budget`    | `apps/web/src/app/api/wedding/budget`    | `apps/web/src/server/wedding/budget`    | `packages/api/src/wedding/budget`    | `packages/query-kit/src/queries/budget.ts`    |
| Vendors       | `apps/web/src/app/wedding/vendors`   | `apps/web/src/app/api/wedding/vendors`   | `apps/web/src/server/wedding/vendors`   | `packages/api/src/wedding/vendors`   | `packages/query-kit/src/queries/vendors.ts`   |
| Documents     | `apps/web/src/app/wedding/documents` | `apps/web/src/app/api/wedding/documents` | `apps/web/src/server/wedding/documents` | `packages/api/src/wedding/documents` | `packages/query-kit/src/queries/documents.ts` |

## Shared UI

- Components live in `packages/ui/src/components`.
- Utilities live in `packages/ui/src/lib`.
- Global shared styles live in `packages/ui/src/styles`.
- App global styles live in `apps/web/src/app/globals.css`.

## Database

- Migrations live in `database/migrations`.
- Migration runner: `scripts/db/migrate.mjs`.
- Development seed: `scripts/db/seed-dev.mjs`.

When a database column or table changes, update the related domain schema/type, server SQL, route handler behavior, and UI assumptions together.

## Common Change Paths

### Add a field to a wedding entity

1. Add an append-only migration in `database/migrations`.
2. Update the relevant `packages/api/src/wedding/*/schema.ts`.
3. Update the related `types.ts` or inferred types if needed.
4. Update server SQL in `apps/web/src/server/wedding/*`.
5. Update API route parsing/serialization if needed.
6. Update client API and query helpers if the response shape changes.
7. Update the page and form components.

### Add a new shared UI component

1. Check `packages/ui/src/components` for an existing primitive.
2. Add the component under `packages/ui/src/components`.
3. Export it through the package export pattern in `packages/ui/package.json` only if a new export shape is needed.
4. Use semantic tokens and existing variants.

### Add a new app page

1. Add the route under `apps/web/src/app`.
2. Keep server-side data loading in server modules where possible.
3. Keep reusable primitives in `packages/ui`; keep feature-specific components near the route.
4. Add query helpers when client-side fetching or caching is needed.
