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
- Define semantic colors in `configs/tailwind/theme.css`.
- Use semantic Tailwind tokens and existing component variants.
- Avoid raw color utilities when a semantic token or component variant exists.
- Use `gap-*` for spacing in flex/grid layouts.
- Use `size-*` when width and height are equal.
- Client components that use hooks, browser APIs, or event handlers need `"use client"`.

## Page Structure

The general Household Ledger and Household Calendar live under
`apps/web/src/app/(main)/ledger` and `apps/web/src/app/(main)/calendar`.

The root shows the shared balance against the monthly budget, income and expenses,
the next three schedules including ongoing events, and ledger shortcuts.
On desktop, the ledger and settings
menus start open and collapse independently. The compact sidebar shows all
links as icons and preserves each menu's state when expanded again.
Mobile navigation opens a bottom sheet for each group. Member names and colors
are fixed. Requests to `/settings` redirect to `/settings/budget`.

## Verification

For UI changes, run:

- `pnpm --filter web lint`
- `pnpm check:types --filter=web`
- `pnpm --filter web test`

When behavior or layout changes materially, run `pnpm dev` and manually check the affected route.
