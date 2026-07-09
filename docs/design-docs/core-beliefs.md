# Core Beliefs

## Agent Readability

The repository should be understandable from checked-in files. If a future agent needs a Slack thread, a memory, or a private note to make a correct change, that knowledge belongs in `docs/` or a nearby code comment.

## Small Stable Entry Points

`AGENTS.md` should stay short and point to durable references. Large explanations belong in focused documents.

## Mechanical Feedback

Repeated review comments should become scripts, tests, lint rules, or documented invariants. Prefer checks that tell an agent how to fix the problem.

## Boring Boundaries

Predictable package boundaries are more valuable than clever abstractions. Keep domain contracts, query helpers, UI primitives, and app-specific code in their own layers.
