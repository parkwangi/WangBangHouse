import { describe, expect, it, vi } from 'vitest';

import { getBuiltInKoreanHolidays } from './get-korean-holidays';

vi.mock('server-only', () => ({}));

describe('built-in Korean holidays', () => {
  it('includes multi-day lunar holidays and substitute holidays', () => {
    const holidays = getBuiltInKoreanHolidays(2026);
    const byDate = new Map(
      holidays.map((holiday) => [holiday.date, holiday.name]),
    );

    expect(byDate.has('2026-02-15')).toBe(false);
    expect(byDate.get('2026-02-16')).toBe('설날');
    expect(byDate.get('2026-02-17')).toBe('설날');
    expect(byDate.get('2026-02-18')).toBe('설날');
    expect(byDate.has('2026-02-19')).toBe(false);
    expect(byDate.get('2026-08-15')).toBe('광복절');
    expect(byDate.get('2026-08-17')).toContain('대체공휴일');
  });
});
