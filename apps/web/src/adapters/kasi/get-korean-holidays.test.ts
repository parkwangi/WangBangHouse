import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getKoreanHolidays } from './get-korean-holidays';

const { get, json } = vi.hoisted(() => ({
  get: vi.fn(),
  json: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('@repo/env', () => ({
  env: {
    kasiSpecialDayServiceKey: 'test-service-key',
  },
}));
vi.mock('ky', () => ({
  default: {
    get,
  },
}));

describe('getKoreanHolidays', () => {
  beforeEach(() => {
    get.mockReturnValue({ json });
    json.mockResolvedValue({
      response: {
        body: {
          items: {
            item: [
              {
                dateName: '설날',
                isHoliday: 'Y',
                locdate: 20270207,
              },
              {
                dateName: '기념일',
                isHoliday: 'N',
                locdate: 20270208,
              },
            ],
          },
        },
      },
    });
  });

  it('returns only public holidays in the calendar shape', async () => {
    await expect(getKoreanHolidays(2027)).resolves.toEqual([
      {
        date: '2027-02-07',
        name: '설날',
      },
    ]);

    expect(get).toHaveBeenCalledWith(
      expect.stringContaining('SpcdeInfoService/getRestDeInfo'),
      {
        searchParams: {
          solYear: '2027',
          numOfRows: '100',
          ServiceKey: 'test-service-key',
        },
      },
    );
  });
});
