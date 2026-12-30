import { expect, it } from 'vitest';

import type { HouseholdScheduleItem } from '@repo/api/household/calendar/types';

import { layoutMonth } from './schedule-layout';

function event(
  id: string,
  scheduledOn: string,
  endsOn?: string,
): HouseholdScheduleItem {
  return {
    id,
    scheduledOn,
    endsOn,
    title: id,
    owner: 'shared',
    startTime: null,
    endTime: null,
    memo: null,
    createdAt: '2026-05-01T00:00:00Z',
    updatedAt: '2026-05-01T00:00:00Z',
  };
}

it('spans three dates with one bar and keeps each date selectable', () => {
  const trip = event('trip', '2026-06-01', '2026-06-03');
  const days = layoutMonth({ month: '2026-06', items: [trip] });
  expect(days.get('2026-06-01')?.bars).toMatchObject([{ days: 3, row: 0 }]);
  for (const date of ['2026-06-02', '2026-06-03']) {
    expect(days.get(date)).toMatchObject({ items: [trip], bars: [] });
  }
  expect(days.get('2026-06-04')?.items).toEqual([]);
});

it('splits at Sundays and clips at the month boundary', () => {
  const days = layoutMonth({
    month: '2026-06',
    items: [event('trip', '2026-05-30', '2026-06-08')],
  });
  expect(days.get('2026-06-01')?.bars).toMatchObject([
    { days: 6, continuesBefore: true, continuesAfter: true },
  ]);
  expect(days.get('2026-06-07')?.bars).toMatchObject([
    { days: 2, continuesBefore: true, continuesAfter: false },
  ]);
});

it('reserves the entire span and counts hidden events on their dates', () => {
  const days = layoutMonth({
    month: '2026-06',
    items: [
      event('one', '2026-06-02'),
      event('two', '2026-06-02'),
      event('trip', '2026-06-01', '2026-06-03'),
    ],
  });
  expect(days.get('2026-06-02')).toMatchObject({
    bars: [{ row: 1, days: 1 }],
    hiddenCount: 1,
  });
  expect(days.get('2026-06-02')?.items).toHaveLength(3);
  expect(days.get('2026-06-03')?.hiddenCount).toBe(0);
});
