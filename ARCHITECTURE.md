# Architecture

WangBangHouse is a private single-household web platform implemented as a pnpm
monorepo. Its product surfaces are a general Household Ledger, Household
Calendar, and a Wedding module, centered on one Next.js application and a small
set of shared packages.

## System Layers

```text
apps/web
  UI pages and feature components
  API route handlers
  application use cases
  server-only external adapters

packages/query-kit
  query keys and query option helpers

packages/api
  domain response models and transport-facing interfaces

packages/validator
  Zod request, form, and boundary contracts

packages/repositories
  file-backed Household Ledger, Household Calendar, and Wedding persistence

packages/env
  validated environment access

packages/constants
  values shared across runtime package seams

packages/ui
  reusable UI primitives

database/migrations
  append-only PostgreSQL schema history
```

## Dependency Direction

- `apps/web` may depend on all runtime packages.
- `packages/query-kit` may depend on `@repo/api`.
- `packages/api` may depend on `@repo/validator`.
- `packages/repositories` may depend on `@repo/api`, `@repo/constants`, and `@repo/env`.
- `packages/validator`, `packages/env`, and `packages/constants` are leaf modules and must not depend on app or domain implementation packages.
- Runtime packages must not depend on `apps/web`.
- `packages/ui` must not depend on `apps/web` or wedding domain packages.
- Config packages in `packages/configs` should remain infrastructure-only.

## Request Flow

Server-rendered reads use:

1. Server page in `apps/web/src/app/(main)/*`.
2. Application query in `apps/web/src/application/*`.
3. Persistence module in `packages/repositories/src/*` or a
   server-only external adapter in `apps/web/src/adapters/*`.

Browser-originated reads and mutations use:

1. Client component in `apps/web/src/app/(main)/*`.
2. Client API wrapper in `apps/web/src/api/client`.
3. Route handler in `apps/web/src/app/(server)/api/*/route.ts`.
4. Feature application module in `apps/web/src/application/*`.
5. Persistence module or server-only external adapter.

Server pages must not call Route Handlers through HTTP. Route Handlers remain
the transport seam for browser calls and file downloads. Both server pages and
Route Handlers call the same application interface; Route Handlers must not
orchestrate persistence workflows directly.

## Data Rules

- Parse data at process and network boundaries.
- Parse request and form inputs with Zod contracts from `packages/validator`.
- Parse transport responses with schemas owned by `packages/api`.
- Keep secrets and external-service credentials inside server-only adapters.
- Keep database migrations append-only.
- Update seed data when a schema change would otherwise make local development misleading.
- Keep ignored local data under `apps/web/storage/local`. File-backed writes
  must use a temporary file and atomic replacement so an interrupted write does
  not destroy the last complete local data file.
- Wedding uses one validated `wedding.json` aggregate for Wedding Schedule
  Items, Budget Items with paid and remaining amounts, and contract metadata. Contract
  binaries live beside it under `storage/local`.
- The wedding date is fixed at `2027-05-29` in `@repo/constants/wedding`.
  There is no target budget or editable Wedding Settings. Legacy file settings
  are ignored on read and omitted on the next write.

## UI Rules

- Reusable primitives live in `packages/ui`.
- User-facing routes and the application shell live under `apps/web/src/app/(main)`.
- HTTP-only Route Handlers live under `apps/web/src/app/(server)`.
- Feature-specific components stay near their route in `apps/web/src/app`.
- Components that use React hooks, browser APIs, or event handlers need `"use client"`.
- Prefer existing `@repo/ui/components/*` components before adding new primitives.

## Agent Notes

The architecture should be readable to an AI agent without external context. When a repeated architectural decision is made in review, encode it here or in a focused document under `docs/`.
