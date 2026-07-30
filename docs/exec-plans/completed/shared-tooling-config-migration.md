# Shared Tooling Config Migration

Status: Completed on 2026-07-30.

## Goal

Adopt the reusable development-tool configuration patterns from
`mms-frontend` while keeping WangBangHouse's package layout and wedding UI
theme stable.

## Scope

In scope:

- Shared ESLint presets under `packages/configs/eslint-config`
- Shared Oxlint and type-aware tsgolint presets
- Shared Prettier plugins and import ordering
- Shared Tailwind v4 CSS package while preserving existing semantic tokens
- Shared TypeScript presets and package consumers
- Workspace scripts, dependencies, and lockfile updates

Out of scope:

- MMS typography tokens and manufacturing-specific lint rules
- Sentry configuration
- Storybook and Sandcastle configuration
- Shared Vitest infrastructure
- Product UI redesign

## Acceptance Criteria

- Every app and code package consumes the shared ESLint and TypeScript presets.
- ESLint and Oxlint both run from `pnpm lint`.
- Prettier resolves all shared plugins from workspace consumers.
- Tailwind continues to expose the current shadcn semantic color variables.
- Existing build, typecheck, lint, and tests pass.

## Constraints

- Keep configuration packages under `packages/configs` as documented in
  `AGENTS.md`.
- Preserve the existing shadcn `new-york`/Radix semantic token contract.
- Do not copy MMS environment restrictions or project-specific rule overrides.
- Keep the repository on its current pnpm major version.

## Verification

Completed:

- `pnpm install` — passed
- `pnpm format:check` — passed
- `pnpm harness:check` — passed (docs, ESLint, Oxlint, typecheck, tests)
- `pnpm verify:build` — passed outside the filesystem sandbox required by
  Turbopack's local process/port behavior

The production build retains one non-blocking Next.js NFT tracing warning for
the existing `next.config.ts` import trace.
