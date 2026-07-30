# Next Backend Structure Refinement

## Goal

Keep WangBangHouse on the Next.js backend-for-frontend architecture while
making Route Handlers thin and concentrating wedding use cases in application
modules.

## Scope

In scope:

- Split the wedding application module by feature.
- Move mutation orchestration out of Route Handlers.
- Reuse one Budget summary rule in Budget Ledger and Dashboard reads.
- Add focused tests at the application and repository interfaces.
- Update the feature map to match the resulting structure.

Out of scope:

- Splitting out a Python, Java, or standalone Node backend.
- Authentication and authorization behavior.
- Changing public HTTP routes or response shapes.
- Replacing the local contract-file storage adapter.

## Acceptance Criteria

- Server pages call feature application modules directly.
- Route Handlers validate transport input, call an application use case, and
  translate the result to HTTP.
- Contract-file compensation is hidden behind the Budget application
  interface.
- Budget Ledger and Dashboard use the same remaining-budget calculation.
- Focused tests cover contract-file success and compensation, and Dashboard
  summary reuse.

## Verification

- `pnpm --filter web test`
- `pnpm --filter @repo/repositories test`
- `pnpm typecheck`
- `pnpm harness:check`

## Outcome

- Feature application modules now serve both server pages and Route Handlers.
- Route Handlers no longer import wedding persistence modules directly.
- The Budget contract workflow and its compensation behavior are hidden behind
  the Budget application interface.
- Dashboard reuses the Budget Ledger summary and remaining-amount rule.
- Focused application and repository tests were added.
- `pnpm harness:check` passes.
