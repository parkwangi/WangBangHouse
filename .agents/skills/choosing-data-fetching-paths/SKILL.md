---
name: choosing-data-fetching-paths
description: Choose a read or write path for Next.js server pages, Route Handlers, client fetches, forms, shared JSON storage and private ledger access.
---

# Choosing a data fetching path

Classify a request by how the result is used. Trace an existing path in the
same feature before introducing a new transport.

| Intent | Path in WangBangHouse |
| --- | --- |
| Server-rendered page data | Page → application function → repository |
| Browser read after interaction | Client API → Route Handler → application function → repository |
| One-off read | Await the existing API method in the initiating handler |
| Saved change | Client API → validated Route Handler → application write → refresh affected data |

For a shared monthly ledger read, start at
`apps/web/src/app/(main)/ledger/shared/page.tsx`. Server components call
`apps/web/src/application/household` directly. Avoid HTTP requests to the
app's own routes. Keep file operations in `packages/repositories` and
secret-bearing external calls in `apps/web/src/adapters`.

Private ledgers load through the authenticated client after unlock. Reuse
`apps/web/src/api/client/ledger.ts` and the owner-specific access flow.
Do not send private records to the home page or shared caches.

## Changes to a contract

1. Update request validation in `packages/validator` and response models
   and transport methods in `packages/api`.
2. Trace the repository, application module, Route Handler, and client
   wrapper. Follow the existing ky wiring in `apps/web/src/api/client`.
3. Reuse the feature refresh path. Ledger dialogs call `useLedgerActions`
   so a private ledger reloads through the unlocked session.
4. Test invalid input, missing or damaged files, and the affected UI.
   Preserve atomic replacement and compatibility with existing JSON records.

Adapted from the choosing-data-fetching-paths skill in mms-frontend.
