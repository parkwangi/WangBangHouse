import type { HouseholdCalendarPageData } from '@repo/api/household/calendar/types';
import {
  householdCalendarMonthSchema,
  scheduleDateSchema,
} from '@repo/validator/household/calendar';

import { getApiErrorMessage } from '~/api/error';
import { getCalendarViewData } from '~/application/household/calendar';
import { HouseholdCalendarPage } from './_components/calendar-page';

export const dynamic = 'force-dynamic';

interface CalendarPageProps {
  searchParams: Promise<{
    month?: string | string[];
    date?: string | string[];
  }>;
}

export default async function CalendarPage({
  searchParams,
}: CalendarPageProps) {
  const { month: requestedMonth, date } = await searchParams;
  const initialDate = scheduleDateSchema.safeParse(date).data;
  const parsedMonth = householdCalendarMonthSchema.safeParse(
    typeof requestedMonth === 'string' ? requestedMonth : undefined,
  );
  const month =
    initialDate?.slice(0, 7) ?? parsedMonth.data ?? getCurrentMonth();
  const result = await loadCalendarPageData(month);
  return (
    <HouseholdCalendarPage
      key={initialDate ?? month}
      initialDate={initialDate}
      {...result}
    />
  );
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
      data: { month, items: [] },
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
