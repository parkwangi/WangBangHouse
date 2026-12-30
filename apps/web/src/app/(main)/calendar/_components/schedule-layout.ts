import type {
  HouseholdCalendarPageData,
  HouseholdScheduleItem,
} from '@repo/api/household/calendar/types';

interface ScheduleBar {
  item: HouseholdScheduleItem;
  row: number;
  days: number;
  continuesBefore: boolean;
  continuesAfter: boolean;
}

export interface ScheduleDay {
  items: HouseholdScheduleItem[];
  bars: ScheduleBar[];
  hiddenCount: number;
}

export function layoutMonth({ month, items }: HouseholdCalendarPageData) {
  const days = new Map<string, ScheduleDay>();
  const cursor = new Date(`${month}-01T00:00:00Z`);
  let week: string[] = [];
  while (cursor.toISOString().startsWith(month)) {
    const key = cursor.toISOString().slice(0, 10);
    week.push(key);
    days.set(key, { items: [], bars: [], hiddenCount: 0 });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    if (cursor.getUTCDay() === 0 || !cursor.toISOString().startsWith(month)) {
      layoutWeek(week, items, days);
      week = [];
    }
  }
  return days;
}

function layoutWeek(
  week: string[],
  items: HouseholdScheduleItem[],
  days: Map<string, ScheduleDay>,
) {
  const ranges = items.flatMap((item) => {
    const dates = week.filter(
      (date) =>
        date >= item.scheduledOn && date <= (item.endsOn ?? item.scheduledOn),
    );
    for (const date of dates) days.get(date)?.items.push(item);
    const first = dates[0];
    const last = dates.at(-1);
    return first && last ? [{ item, dates, first, last }] : [];
  });

  // Keep ongoing events visible before placing new events in the same week.
  ranges.sort(
    (a, b) =>
      Number(b.first > b.item.scheduledOn) -
        Number(a.first > a.item.scheduledOn) || b.dates.length - a.dates.length,
  );
  const rows = [new Set<string>(), new Set<string>()];
  for (const { item, dates, first, last } of ranges) {
    const row = rows.findIndex((occupied) =>
      dates.every((date) => !occupied.has(date)),
    );
    if (row < 0) {
      for (const date of dates) {
        const day = days.get(date);
        if (day) day.hiddenCount++;
      }
      continue;
    }
    for (const date of dates) rows[row]?.add(date);
    days.get(first)?.bars.push({
      item,
      row,
      days: dates.length,
      continuesBefore: first > item.scheduledOn,
      continuesAfter: last < (item.endsOn ?? item.scheduledOn),
    });
  }
}
