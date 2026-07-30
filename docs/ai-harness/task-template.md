# AI Task Template

Use this template when asking an AI coding agent to work on this repository.

```md
## Goal

Describe the user-visible outcome.

## Scope

In scope:

- Feature area or files

Out of scope:

- Anything the agent should avoid changing

## Acceptance Criteria

- What must work when the task is complete
- Important edge cases
- UI states or data states that must be covered

## Constraints

- Product wording from `CONTEXT.md`
- Design or architecture constraints
- Compatibility requirements

## Verification

Run:

- `pnpm typecheck`
- `pnpm test`
- Any narrower command relevant to the change

Manual check:

- Page or workflow to open
- Expected behavior
```

## Good Prompt Shape

```md
Add a paid amount field to the Budget Ledger.

Read `AGENTS.md`, `CONTEXT.md`, and `docs/ai-harness/project-map.md` first.

Acceptance:

- The ledger can store contracted amount and paid amount separately.
- Remaining amount is derived without changing existing budget terminology.
- Existing budget rows still render after migration and seed.

Verification:

- Run `pnpm typecheck`
- Run `pnpm test`
- Run the app and check `/wedding/budget`
```
