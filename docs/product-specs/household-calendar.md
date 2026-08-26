# Household Calendar MVP

## Purpose

The Household Calendar records general family appointments and everyday plans.
It is separate from the Wedding Plan, which only tracks wedding preparation.

## Schedule Item

Each Schedule Item records a date, title, category, optional start and end time,
and optional memo. The first MVP supports one date per item.

## Monthly View

The page opens to the current Korean month and date. A monthly calendar shows up
to two item summaries per day. Selecting a date reveals all items for that day
and makes it the default date for a new item.

Saturdays are blue. Sundays and Korean public holidays are red, and available
holiday names appear in their calendar cells. Holiday API failures do not block
the locally stored schedule calendar.

## Categories

The default options are 가족, 집안일, 약속, 병원, 기념일, 여행, 업무, and 기타.
Users may enter another category, which becomes available across months after an
item is saved with it.

## Persistence Limits

The local JSON adapter is intended for one computer. Repetition, reminders,
notifications, multi-day ranges, attendees, external calendar synchronization,
and PostgreSQL are outside the first MVP.
