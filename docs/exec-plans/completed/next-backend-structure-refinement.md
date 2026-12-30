# Next Backend Structure Refinement

## Goal

Keep WangBangHouse on the Next.js backend-for-frontend architecture while
making Route Handlers thin and concentrating use cases in application
modules.

## Scope

In scope:

- Split the application module by feature.
- Move mutation orchestration out of Route Handlers.
- Add focused tests at the application and repository interfaces.
- Update the feature map to match the resulting structure.

Out of scope:

- Splitting out a Python, Java, or standalone Node backend.
- Authentication and authorization behavior.
- Changing public HTTP routes or response shapes.

## Acceptance Criteria

- Server pages call feature application modules directly.
- Route Handlers validate transport input, call an application use case, and
  translate the result to HTTP.

## Verification

- `pnpm --filter web test`
- `pnpm --filter @repo/repositories test`
- `pnpm typecheck`
- `pnpm harness:check`

## Outcome

- Feature application modules now serve both server pages and Route Handlers.
- Route Handlers no longer import persistence modules directly.
- Focused application and repository tests were added.
- `pnpm harness:check` passes.
