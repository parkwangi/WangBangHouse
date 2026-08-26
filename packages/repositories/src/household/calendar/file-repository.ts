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
  startTime?: string;
  endTime?: string;
  category: string;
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
const defaultCategories = [
  '가족',
  '집안일',
  '약속',
  '병원',
  '기념일',
  '여행',
  '업무',
  '기타',
];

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
      .filter((item) => item.scheduledOn.startsWith(`${month}-`))
      .sort(compareItems);

    return {
      month,
      items,
      categoryOptions: collectCategoryOptions(file.items),
    };
  }

  function createItem(values: ScheduleItemValues) {
    return mutate((file) => {
      const timestamp = now().toISOString();
      const item: HouseholdScheduleItem = {
        id: createId(),
        ...values,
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

  return { getPageData, createItem, updateItem, deleteItem };
}

function collectCategoryOptions(items: HouseholdScheduleItem[]) {
  const defaults = new Set(defaultCategories);
  const customCategories = [...new Set(items.map((item) => item.category))]
    .filter((category) => !defaults.has(category))
    .sort((left, right) => left.localeCompare(right, 'ko-KR'));
  return [...defaultCategories, ...customCategories];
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
