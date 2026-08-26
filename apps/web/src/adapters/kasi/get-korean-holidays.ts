import 'server-only';

import Holidays from 'date-holidays';
import ky from 'ky';
import { z } from 'zod';

import { env } from '@repo/env';

const koreanHolidayResponseSchema = z.object({
  response: z.object({
    body: z.object({
      items: z.object({
        item: z.array(
          z.object({
            dateName: z.string(),
            isHoliday: z.string(),
            locdate: z.number(),
          }),
        ),
      }),
    }),
  }),
});

export interface KoreanHoliday {
  date: string;
  name: string;
}

export async function getKoreanHolidays(
  year: number,
): Promise<KoreanHoliday[]> {
  const response = await ky
    .get(
      'http://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/getRestDeInfo',
      {
        searchParams: {
          solYear: String(year),
          numOfRows: '100',
          ServiceKey: env.kasiSpecialDayServiceKey,
        },
      },
    )
    .json();
  const holidays = koreanHolidayResponseSchema.parse(response);

  return holidays.response.body.items.item
    .filter((holiday) => holiday.isHoliday === 'Y')
    .map((holiday) => ({
      date: formatLocdate(holiday.locdate),
      name: holiday.dateName,
    }));
}

export function getBuiltInKoreanHolidays(year: number): KoreanHoliday[] {
  const calendar = new Holidays('KR');

  return calendar
    .getHolidays(year, 'ko')
    .filter((holiday) => holiday.type === 'public')
    .flatMap((holiday) => expandHolidayDates(holiday));
}

function expandHolidayDates(holiday: {
  start: Date;
  end: Date;
  name: string;
}): KoreanHoliday[] {
  const dates: KoreanHoliday[] = [];
  const dayMilliseconds = 24 * 60 * 60 * 1000;
  const startTimestamp =
    holiday.start.getTime() - (holiday.name === '설날' ? dayMilliseconds : 0);
  const endTimestamp =
    holiday.end.getTime() - (holiday.name === '설날' ? dayMilliseconds : 0);

  for (
    let timestamp = startTimestamp;
    timestamp < endTimestamp;
    timestamp += dayMilliseconds
  ) {
    dates.push({
      date: new Date(timestamp).toLocaleDateString('sv-SE', {
        timeZone: 'Asia/Seoul',
      }),
      name: holiday.name,
    });
  }

  return dates;
}

function formatLocdate(locdate: number) {
  const value = String(locdate);

  return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
}
