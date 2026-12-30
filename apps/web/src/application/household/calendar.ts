import 'server-only';

import type {
  CreateHouseholdScheduleItemInput,
  UpdateHouseholdScheduleItemInput,
} from '@repo/validator/household/calendar';
import {
  createHouseholdScheduleItem,
  deleteHouseholdScheduleItem,
  getHouseholdCalendarPageData,
  getUpcomingHouseholdSchedules,
  updateHouseholdScheduleItem,
} from '@repo/repositories/household/calendar';

import {
  getBuiltInKoreanHolidays,
  getKoreanHolidays,
} from '~/adapters/kasi/get-korean-holidays';

export function getCalendarPageData(month: string) {
  return getHouseholdCalendarPageData(month);
}

export function getUpcomingSchedules(today: string, time: string) {
  return getUpcomingHouseholdSchedules(today, time, 3);
}

export async function getCalendarViewData(month: string) {
  const year = Number(month.slice(0, 4));
  const [data, remoteHolidays] = await Promise.all([
    getHouseholdCalendarPageData(month),
    getKoreanHolidays(year).catch(() => []),
  ]);
  const holidays = mergeHolidays(
    getBuiltInKoreanHolidays(year),
    remoteHolidays,
  );

  return { data, holidays };
}

function mergeHolidays(
  builtIn: { date: string; name: string }[],
  remote: { date: string; name: string }[],
) {
  return [
    ...new Map(
      [...builtIn, ...remote].map((holiday) => [holiday.date, holiday]),
    ).values(),
  ];
}

export function createScheduleItem(input: CreateHouseholdScheduleItemInput) {
  return createHouseholdScheduleItem(input);
}

export function updateScheduleItem(input: UpdateHouseholdScheduleItemInput) {
  return updateHouseholdScheduleItem(input);
}

export function deleteScheduleItem(id: string) {
  return deleteHouseholdScheduleItem(id);
}
