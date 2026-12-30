# Linting

Run `pnpm lint` for both linters. Add rules to `configs/oxlint` first.
Keep each rule in one linter. Use ESLint for checks Oxlint cannot express,
including Tailwind classes, package imports and custom rules. Keep type-aware
checks in Oxlint. Give any inline exception a narrow scope and a reason.

The application and workspace type checks use TypeScript 7. The ESLint
config uses the `ts6` catalog because typescript-eslint needs the older
compiler API. Run `pnpm check:types --filter=web` to regenerate route types
and check the app.
