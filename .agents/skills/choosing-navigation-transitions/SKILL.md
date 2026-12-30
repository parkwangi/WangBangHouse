---
name: choosing-navigation-transitions
description: Navigation and refetch-feedback discipline for `apps/web` pages. Use before writing a router call (`push`, `replace`, `refresh`), a URL change from a tab, filter, search, sort or pagination control, a `window.history.pushState`, or any loading overlay, spinner or pending state for page data — even when the user names only the feature. Triggers on "탭 전환", "필터 적용", "새로고침", "로딩 표시".
---

# Navigation transitions

Decide which data changes before choosing the navigation.

- For a destination with a known URL, use a Next.js Link. Calendar deep
  links use `/calendar?date=YYYY-MM-DD` and month links use
  `/calendar?month=YYYY-MM`.
- For imperative navigation, use the App Router in a client component.
  Push a destination when Back should restore the previous view. Replace
  when correcting the current URL. Preserve relevant search parameters.
- Keep a local selection or a calendar/list switch in component state when
  all data is already present. Reuse the private ledger month handler
  for protected reads.
- After a successful write, refresh the data source for the current view.
  Use the existing ledger actions or the calendar dialog's refresh pattern.

## Pending feedback

Show progress near the action or content being refreshed. Disable duplicate
submits, keep unrelated controls usable, and retain the draft on errors.
Check back and forward navigation, month changes, mobile layout, and keyboard
focus after a dialog closes. Keep session tokens out of URLs.

Adapted from the choosing-navigation-transitions skill in mms-frontend.
