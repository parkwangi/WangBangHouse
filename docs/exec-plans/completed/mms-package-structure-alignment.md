# MMS Package Structure Alignment

Status: Completed on 2026-07-30.

## Goal

Align WangBangHouse's application package responsibilities with the reusable
package structure in `mms-frontend` while preserving all behavior and product language.

## Scope

In scope:

- Add `@repo/validator` as the shared Zod contract and form-schema package.
- Keep `@repo/api` focused on domain response models and transport-facing
  contracts, consuming and re-exporting validator-owned request contracts only
  when compatibility requires it.
- Add `@repo/repositories` for persistence modules.
- Add `@repo/env` for validated server environment access.
- Update `apps/web`, workspace configuration, and durable
  architecture documentation to use the new package seams.
- Group user-facing routes and their shell under `app/(main)`.
- Group Route Handlers under `app/(server)` while preserving their
  public URLs.
- Add a shared application query seam for Server Components and GET Route
  Handlers.
- Isolate the KASI integration and its credential in a server-only adapter.
- Remove Server Component self-HTTP calls and obsolete server API/query
  wrappers.

Out of scope:

- Empty parity packages with no WangBangHouse implementation, including
  `@repo/icon`.
- MMS product domains, Sentry, Storybook, Firebase, or MMS-specific tooling.
- UI redesign, route changes, and behavior changes.
- Query-key hierarchy or React form/state refactors beyond import updates.

## Package Interfaces

- `@repo/validator/<domain>` owns Zod request and form schemas whose consumers
  include more than one package.
- `@repo/api/<domain>` owns public domain types and response models presented to
  transport callers.
- `@repo/repositories/<domain>` owns persistence behind domain-level functions.
- `@repo/env` owns parsing and exposing required process environment values.

## Migration Order

1. Introduce package scaffolds and dependency direction.
2. Move validator-owned schemas and update public exports.
3. Move persistence into repositories.
4. Route environment reads through `@repo/env`.
5. Update app/query imports and remove obsolete implementation paths.
6. Update architecture and harness documentation.
7. Separate the App Router into `(main)` and `(server)` route groups.
8. Route server-rendered reads through application queries and isolate KASI
   behind a server-only adapter.

## Acceptance

- Existing pages and API routes retain their current URLs and behavior.
- The root layout owns only document-level concerns; `(main)/layout.tsx` owns
  the application shell.
- `apps/web` no longer owns persistence implementations.
- Shared Zod contracts are imported from `@repo/validator`.
- Direct environment reads are isolated behind
  `@repo/env`.
- No empty package is added solely to mirror `mms-frontend`.
- Server pages access repositories and external adapters through application
  queries without calling the app's own Route Handlers over HTTP.
- `@repo/api` has no environment or secret dependency.
- Workspace lint, typecheck, tests, docs check, and production build pass.

## Verification

- `pnpm install` — passed.
- `pnpm format` — passed.
- `pnpm harness:check` — passed (docs, ESLint, Oxlint, typecheck, tests).
- `pnpm verify:build` — passed outside the filesystem sandbox required by
  Turbopack's local process and port behavior.
- Production client chunks contain no `KASI_SPECIAL_DAY_SERVICE_KEY` identifier.
