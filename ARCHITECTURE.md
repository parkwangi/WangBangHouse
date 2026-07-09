# Architecture

WangBangHouse is a pnpm monorepo centered on one Next.js application and a small set of shared packages.

## System Layers

```text
apps/web
  UI pages and feature components
  API route handlers
  server-side data access

packages/query-kit
  query keys and query option helpers

packages/api
  domain schemas, types, and shared API contracts

packages/ui
  reusable UI primitives

database/migrations
  append-only PostgreSQL schema history
```

## Dependency Direction

- `apps/web` may depend on `@repo/api`, `@repo/query-kit`, and `@repo/ui`.
- `packages/query-kit` may depend on `@repo/api`.
- `packages/api` must not depend on `apps/web`, `packages/query-kit`, or `packages/ui`.
- `packages/ui` must not depend on `apps/web` or wedding domain packages.
- Config packages in `packages/configs` should remain infrastructure-only.

## Request Flow

For DB-backed wedding features, the usual flow is:

1. Page or client component in `apps/web/src/app/wedding/*`.
2. Client or server API wrapper in `apps/web/src/api`.
3. Route handler in `apps/web/src/app/api/wedding/*/route.ts`.
4. Server data module in `apps/web/src/server/wedding/*`.
5. Schema and type contract in `packages/api/src/wedding/*`.
6. Query helper in `packages/query-kit/src/queries/*` when cached client/server queries are involved.

## Data Rules

- Parse data at process and network boundaries.
- Use Zod schemas from `packages/api` for request and response contracts.
- Keep database migrations append-only.
- Update seed data when a schema change would otherwise make local development misleading.

## UI Rules

- Reusable primitives live in `packages/ui`.
- Feature-specific components stay near their route in `apps/web/src/app`.
- Components that use React hooks, browser APIs, or event handlers need `"use client"`.
- Prefer existing `@repo/ui/components/*` components before adding new primitives.

## Agent Notes

The architecture should be readable to an AI agent without external context. When a repeated architectural decision is made in review, encode it here or in a focused document under `docs/`.
