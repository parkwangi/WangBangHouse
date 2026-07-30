import 'server-only';

import type {
  CreateWeddingScheduleItemInput,
  UpdateWeddingScheduleItemInput,
} from '@repo/validator/wedding/plan';
import {
  createWeddingScheduleItem,
  deleteWeddingScheduleItem,
  getWeddingScheduleItems,
  updateWeddingScheduleItem,
} from '@repo/repositories/wedding/plan';

import { getKoreanHolidays } from '~/adapters/kasi/get-korean-holidays';

export async function getWeddingPlanData() {
  const tasks = await getWeddingScheduleItems();

  return { tasks };
}

export async function getWeddingPlanPageData(year: number) {
  const [plan, holidays] = await Promise.all([
    getWeddingPlanData(),
    getKoreanHolidays(year).catch(() => []),
  ]);

  return {
    ...plan,
    holidays,
  };
}

export function createWeddingPlanItem(input: CreateWeddingScheduleItemInput) {
  return createWeddingScheduleItem(input);
}

export function updateWeddingPlanItem(input: UpdateWeddingScheduleItemInput) {
  return updateWeddingScheduleItem(input);
}

export function deleteWeddingPlanItem(scheduleItemId: string) {
  return deleteWeddingScheduleItem({ scheduleItemId });
}
