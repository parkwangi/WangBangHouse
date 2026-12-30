# Household Calendar MVP

## Purpose

The Household Calendar records general family appointments and everyday plans.

## Schedule Item

Each Schedule Item records an inclusive date range, title, owner, optional start and end time,
and optional memo. Missing end dates default to the start date. Each month lists
overlapping items once. Every covered date opens the same record for edits or
deletion. Start and end times refer to the first and last days respectively.
Choosing 하루 종일 hides both time fields and saves the item without times.
Timed entries require a start time in the form. The end time is optional.

## Monthly View

The page opens to the current Korean month and date. A monthly calendar shows up
to two rows of events. Multi-day items use one continuous bar per week,
clipped at month boundaries. Each day shows its own overflow count. Selecting a date reveals all items for that day
and makes it the default date for a new item.

Saturdays are blue. Sundays and Korean public holidays are red, and available
holiday names appear in their calendar cells. Holiday API failures do not block
the locally stored schedule calendar.

## Schedule owners

One calendar shows 완기 in blue, 예나 in yellow, and 공동 in pink. Ownership
is a visual distinction. Both people can view all schedules. New items default
to 공동. Legacy entries without an owner are read as 공동. The next calendar
write omits obsolete category fields.

## Persistence Limits

The local JSON adapter is intended for one computer. Repetition, reminders,
notifications, attendees, and external calendar synchronization are outside the first MVP.
