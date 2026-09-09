# Frontend

## Stack

- Next.js App Router in `apps/web`.
- React 19.
- Tailwind CSS.
- shadcn/ui-style source components in `packages/ui`.

## Rules

- Prefer existing components from `@repo/ui/components/*`.
- Keep reusable primitives in `packages/ui`.
- Keep feature-specific components near the route that owns them.
- Use semantic Tailwind tokens and existing component variants.
- Avoid raw color utilities when a semantic token or component variant exists.
- Use `gap-*` for spacing in flex/grid layouts.
- Use `size-*` when width and height are equal.
- Client components that use hooks, browser APIs, or event handlers need `"use client"`.

## Page Structure

The general Household Ledger and Household Calendar live under
`apps/web/src/app/(main)/ledger` and `apps/web/src/app/(main)/calendar`.

Wedding feature pages live under `apps/web/src/app/(main)/wedding`.

- `dashboard`: summary and D-day information.
- `plan`: dated wedding preparation schedule items.
- `budget`: Budget Ledger with inline vendor and contract details.
- `vendors` and `documents`: legacy URLs that redirect to the Budget Ledger.

The Dashboard displays the fixed wedding date, 2027-05-29, and its D-day.
There is no Settings page or target-budget comparison. Wedding data pages
render per request.

## Verification

For UI changes, run:

- `pnpm --filter web lint`
- `pnpm --filter web typecheck`
- `pnpm --filter web test`

When behavior or layout changes materially, run `pnpm dev` and manually check the affected route.
