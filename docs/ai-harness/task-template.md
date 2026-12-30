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
Show the monthly balance on the Household Ledger.

Acceptance criteria

- Subtract expenses from income for the selected month.
- Show zero for an empty month.

Run `pnpm typecheck` and `pnpm test`, then check `/ledger`.
```
