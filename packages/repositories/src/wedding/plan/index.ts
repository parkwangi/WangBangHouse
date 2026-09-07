import 'server-only';

import { randomUUID } from 'node:crypto';

import type { WeddingScheduleItem } from '@repo/api/wedding/plan/types';

import { weddingFileRepository } from '../file-repository';

interface CreateWeddingScheduleItemParams {
  title: string;
  category: string;
  scheduledDate?: string;
  memo?: string;
}

type UpdateWeddingScheduleItemParams = CreateWeddingScheduleItemParams & {
  scheduleItemId: string;
};

export async function getWeddingScheduleItems() {
  const file = await weddingFileRepository.read();
  return file.scheduleItems.toSorted(compareScheduleItems);
}

export function createWeddingScheduleItem(
  params: CreateWeddingScheduleItemParams,
) {
  return weddingFileRepository.mutate((file) => {
    const timestamp = new Date().toISOString();
    const item: WeddingScheduleItem = {
      id: randomUUID(),
      title: params.title,
      category: params.category,
      scheduledDate: params.scheduledDate ?? null,
      memo: params.memo ?? null,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    file.scheduleItems.push(item);
    return item;
  });
}

export function updateWeddingScheduleItem(
  params: UpdateWeddingScheduleItemParams,
) {
  return weddingFileRepository.mutate((file) => {
    const index = file.scheduleItems.findIndex(
      (item) => item.id === params.scheduleItemId,
    );
    const current = file.scheduleItems[index];
    if (!current) throw new Error('Wedding 일정을 찾을 수 없습니다.');

    const item: WeddingScheduleItem = {
      ...current,
      title: params.title,
      category: params.category,
      scheduledDate: params.scheduledDate ?? null,
      memo: params.memo ?? null,
      updatedAt: new Date().toISOString(),
    };
    file.scheduleItems[index] = item;
    return item;
  });
}

export function deleteWeddingScheduleItem(params: { scheduleItemId: string }) {
  return weddingFileRepository.mutate((file) => {
    const index = file.scheduleItems.findIndex(
      (item) => item.id === params.scheduleItemId,
    );
    if (index === -1) throw new Error('Wedding 일정을 찾을 수 없습니다.');
    file.scheduleItems.splice(index, 1);
  });
}

function compareScheduleItems(
  left: WeddingScheduleItem,
  right: WeddingScheduleItem,
) {
  return (
    (left.scheduledDate ?? '9999-12-31').localeCompare(
      right.scheduledDate ?? '9999-12-31',
    ) || left.createdAt.localeCompare(right.createdAt)
  );
}
