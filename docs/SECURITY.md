# Security

## Secrets

- Do not commit `.env` or `apps/web/.env.local`.
- Keep service keys in environment files only.
- Do not print secret values in logs, docs, tests, or error messages.

## Data Boundaries

- Validate incoming route handler payloads with schemas from `packages/validator`.
- Avoid trusting browser-provided values for server-side decisions.
- Keep local Household Ledger and Household Calendar persistence server-only and
  under the ignored `apps/web/storage/local` directory. Do not serve the JSON
  files directly.

## External APIs

The Household Calendar can call the Korean public holiday API with `KASI_SPECIAL_DAY_SERVICE_KEY`.

- Read the key from environment variables.
- Access it only from the server-only KASI adapter in `apps/web/src/adapters`.
- Treat upstream failures as recoverable route/page states.
- Do not expose the raw key to client components.

## Agent Rules

- Do not add dependencies that handle secrets, auth, or persistence without explaining why.
- Do not weaken validation to make a task pass.
- If a change affects input validation, persistence, or external API calls, mention the security impact in the handoff.

## Personal ledgers

This is a local, single-process application. Use a trusted machine and
loopback access. Keep it off public networks. Shared data, settings and
initial password setup have no identity check. The first setup creates the
owner file exclusively. A missing file starts setup again. Only use HTTPS
if configuring remote access, with separate service-level authentication.

Each private file uses a per-file salt and scrypt-derived key. AES-256-GCM
authenticates the owner identifier and contents, with a fresh IV on write.
There is no recovery key. Never log request bodies, keys or bearer tokens.

The private API accepts one in-memory session per owner. A new unlock
replaces the previous token. Five failed attempts in five minutes block
further attempts until the window clears. Idle sessions expire after five
minutes. Restarting the process invalidates sessions and resets throttling.
The client keeps its token in memory, and requests a lock on unmount.
Never include private entries in the shared API, server-rendered pages,
shared summaries or cached responses.
