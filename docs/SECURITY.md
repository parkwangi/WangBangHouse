# Security

## Secrets

- Do not commit `.env` or `apps/web/.env.local`.
- Keep service keys in environment files only.
- Do not print secret values in logs, docs, tests, or error messages.

## Data Boundaries

- Validate incoming route handler payloads with schemas from `packages/validator`.
- Avoid trusting browser-provided values for server-side decisions.
- Keep database access in `packages/repositories`.
- Keep local Household Ledger and Household Calendar persistence server-only and
  under the ignored `apps/web/storage/local` directory. Do not serve the JSON
  files directly.

## External APIs

The wedding plan feature can call the Korean public holiday API with `KASI_SPECIAL_DAY_SERVICE_KEY`.

- Read the key from environment variables.
- Access it only from the server-only KASI adapter in `apps/web/src/adapters`.
- Treat upstream failures as recoverable route/page states.
- Do not expose the raw key to client components.

## Agent Rules

- Do not add dependencies that handle secrets, auth, or persistence without explaining why.
- Do not weaken validation to make a task pass.
- If a change affects input validation, persistence, or external API calls, mention the security impact in the handoff.
