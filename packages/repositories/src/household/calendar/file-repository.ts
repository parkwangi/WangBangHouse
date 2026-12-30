import 'server-only';

import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type {
  HouseholdCalendarPageData,
  HouseholdScheduleItem,
} from '@repo/api/household/calendar/types';
import { householdScheduleItemSchema } from '@repo/api/household/calendar/schema';

interface ScheduleItemValues {
  scheduledOn: string;
  endsOn?: string;
  startTime?: string;
  endTime?: string;
  owner: HouseholdScheduleItem['owner'];
  title: string;
  memo?: string;
}

interface CalendarFile {
  version: 1;
  items: HouseholdScheduleItem[];
}

interface FileCalendarRepositoryOptions {
  filePath: string;
  now?: () => Date;
  createId?: () => string;
}

const emptyCalendarFile: CalendarFile = { version: 1, items: [] };
export function createFileCalendarRepository({
  filePath,
  now = () => new Date(),
  createId = randomUUID,
}: FileCalendarRepositoryOptions) {
  let writeQueue = Promise.resolve();

  async function getPageData(
    month: string,
  ): Promise<HouseholdCalendarPageData> {
    const file = await readCalendarFile(filePath);
    const items = file.items
      .filter(
        (item) =>
          item.scheduledOn.slice(0, 7) <= month &&
          (item.endsOn ?? item.scheduledOn).slice(0, 7) >= month,
      )
      .sort(compareItems);

    return {
      month,
      items,
    };
  }

  async function getUpcoming(today: string, time: string, limit: number) {
    const { items } = await readCalendarFile(filePath);
    return items
      .filter((item) => {
        const end = item.endsOn ?? item.scheduledOn;
        return (
          end > today ||
          (end === today && (!item.endTime || item.endTime > time))
        );
      })
      .sort(compareItems)
      .slice(0, limit);
  }

  function createItem(values: ScheduleItemValues) {
    return mutate((file) => {
      const timestamp = now().toISOString();
      const item: HouseholdScheduleItem = {
        id: createId(),
        ...values,
        endsOn: values.endsOn ?? values.scheduledOn,
        startTime: values.startTime ?? null,
        endTime: values.endTime ?? null,
        memo: values.memo ?? null,
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      file.items.push(item);
      return item;
    });
  }

  function updateItem(values: ScheduleItemValues & { id: string }) {
    return mutate((file) => {
      const index = file.items.findIndex((item) => item.id === values.id);
      const current = file.items[index];
      if (!current) throw new Error('수정할 일정을 찾을 수 없습니다.');

      const item: HouseholdScheduleItem = {
        ...current,
        ...values,
        endsOn: values.endsOn ?? values.scheduledOn,
        startTime: values.startTime ?? null,
        endTime: values.endTime ?? null,
        memo: values.memo ?? null,
        updatedAt: now().toISOString(),
      };
      file.items[index] = item;
      return item;
    });
  }

  function deleteItem(id: string) {
    return mutate((file) => {
      const index = file.items.findIndex((item) => item.id === id);
      if (index === -1) throw new Error('삭제할 일정을 찾을 수 없습니다.');
      file.items.splice(index, 1);
    });
  }

  function mutate<T>(change: (file: CalendarFile) => T | Promise<T>) {
    const operation = writeQueue.then(async () => {
      const file = await readCalendarFile(filePath);
      const result = await change(file);
      await writeCalendarFile(filePath, file);
      return result;
    });
    writeQueue = operation.then(
      () => undefined,
      () => undefined,
    );
    return operation;
  }

  return { getPageData, getUpcoming, createItem, updateItem, deleteItem };
}

async function readCalendarFile(filePath: string): Promise<CalendarFile> {
  let content: string;
  try {
    content = await readFile(filePath, 'utf8');
  } catch (error) {
    if (isNodeError(error) && error.code === 'ENOENT') {
      return structuredClone(emptyCalendarFile);
    }
    throw error;
  }

  try {
    const value = JSON.parse(content) as { version?: unknown; items?: unknown };
    if (value.version !== 1 || !Array.isArray(value.items)) {
      throw new Error('unsupported calendar file');
    }
    return {
      version: 1,
      items: householdScheduleItemSchema.array().parse(value.items),
    };
  } catch (error) {
    throw new Error('일정 저장 파일의 형식이 올바르지 않습니다.', {
      cause: error,
    });
  }
}

async function writeCalendarFile(filePath: string, file: CalendarFile) {
  const directory = path.dirname(filePath);
  const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
  await mkdir(directory, { recursive: true });

  try {
    await writeFile(
      temporaryPath,
      `${JSON.stringify(file, null, 2)}\n`,
      'utf8',
    );
    await rename(temporaryPath, filePath);
  } catch (error) {
    await unlink(temporaryPath).catch(() => undefined);
    throw error;
  }
}

function compareItems(
  left: HouseholdScheduleItem,
  right: HouseholdScheduleItem,
) {
  return (
    left.scheduledOn.localeCompare(right.scheduledOn) ||
    (left.startTime ?? '').localeCompare(right.startTime ?? '') ||
    left.createdAt.localeCompare(right.createdAt)
  );
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && 'code' in error;
}
