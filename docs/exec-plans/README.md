# Execution Plans

Execution plans are versioned working notes for tasks that are too large or ambiguous to fit safely in a single prompt.

## When To Create One

Create a plan under `docs/exec-plans/active` when a task:

- Touches multiple feature areas.
- Changes stored data formats or architecture boundaries.
- Needs staged verification.
- Is likely to span multiple agent runs.

Move completed plans to `docs/exec-plans/completed` when the work is merged or no longer active.

## Plan Shape

Use:

- Goal
- Scope
- Acceptance criteria
- Current context
- Steps
- Verification
- Decision log
