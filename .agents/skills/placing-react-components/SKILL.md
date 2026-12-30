---
name: placing-react-components
description: Choose the location and API of a new React component, dialog, slot or shared primitive in apps/web or packages/ui.
---

# Placing React components

## Choose the owner

Does the component know a product term, a route or application data?

- Keep calendar bars, ledger forms and budget summaries in their route's
  `_components` directory under `apps/web/src/app/(main)`.
- Place shared household navigation or member-specific UI in
  `apps/web/src/app/(main)/_components`.
- Put reusable, product-independent primitives in `packages/ui/src/components`.
  Check the existing exports first. Import them via `@repo/ui/components/*`.
  Keep imports pointing from the app to shared UI.

## Shape the interface

Start with one exported app component per feature dialog. A caller supplying
the opener can pass a trigger slot. For external state, accept `open` and
`onOpenChange`. Keep the form and submit behavior close to the feature.
Use separate compound parts when concrete callers compose different layouts.
See the existing exposing-component-slots skill for composition details.

Keep server data reads in the application layer. Limit client boundaries to
interactive components. Check mobile and desktop placement with the same data.

Adapted from the placing-react-components skill in mms-frontend.
