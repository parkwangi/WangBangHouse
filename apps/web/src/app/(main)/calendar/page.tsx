import type { HouseholdCalendarPageData } from '@repo/api/household/calendar/types';
import { householdCalendarMonthSchema } from '@repo/validator/household/calendar';

import { getApiErrorMessage } from '~/api/error';
import { getCalendarViewData } from '~/application/household/calendar';
import { HouseholdCalendarPage } from './_components/calendar-page';

export const dynamic = 'force-dynamic';

interface CalendarPageProps {
  searchParams: Promise<{ month?: string | string[] }>;
}

export default async function CalendarPage({
  searchParams,
}: CalendarPageProps) {
  const requestedMonth = (await searchParams).month;
  const parsedMonth = householdCalendarMonthSchema.safeParse(
    typeof requestedMonth === 'string' ? requestedMonth : undefined,
  );
  const month = parsedMonth.success ? parsedMonth.data : getCurrentMonth();
  const result = await loadCalendarPageData(month);
  return <HouseholdCalendarPage key={month} {...result} />;
}

async function loadCalendarPageData(month: string): Promise<{
  data: HouseholdCalendarPageData;
  holidays: { date: string; name: string }[];
  setupError: string | null;
}> {
  try {
    const result = await getCalendarViewData(month);
    return { ...result, setupError: null };
  } catch (error) {
    return {
      data: { month, items: [], categoryOptions: [] },
      holidays: [],
      setupError: await getApiErrorMessage(
        error,
        '일정 저장 파일을 불러오지 못했습니다.',
      ),
    };
  }
}

function getCurrentMonth() {
  return new Date().toLocaleDateString('sv-SE', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
  });
}
