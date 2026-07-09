# Security

## Secrets

- Do not commit `.env` or `apps/web/.env.local`.
- Keep service keys in environment files only.
- Do not print secret values in logs, docs, tests, or error messages.

## Data Boundaries

- Validate incoming route handler payloads with schemas from `packages/api`.
- Avoid trusting browser-provided values for server-side decisions.
- Keep database access in `apps/web/src/server`.

## External APIs

The wedding plan feature can call the Korean public holiday API with `KASI_SPECIAL_DAY_SERVICE_KEY`.

- Read the key from environment variables.
- Treat upstream failures as recoverable route/page states.
- Do not expose the raw key to client components.

## Agent Rules

- Do not add dependencies that handle secrets, auth, or persistence without explaining why.
- Do not weaken validation to make a task pass.
- If a change affects input validation, persistence, or external API calls, mention the security impact in the handoff.
