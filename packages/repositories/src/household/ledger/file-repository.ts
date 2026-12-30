import 'server-only';

import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type {
  HouseholdLedgerPageData,
  LedgerCategoryOptions,
  LedgerEntry,
  LedgerSummary,
} from '@repo/api/household/ledger/types';
import { ledgerEntrySchema } from '@repo/api/household/ledger/schema';

interface LedgerEntryValues {
  type: LedgerEntry['type'];
  occurredOn: string;
  category: string;
  title: string;
  amount: number;
  memo?: string;
}

interface LedgerFile {
  version: 1;
  entries: LedgerEntry[];
}

export interface LedgerStorage {
  read: () => Promise<string>;
  write: (content: string) => Promise<void>;
}
interface FileLedgerRepositoryOptions {
  storage?: LedgerStorage;
  filePath: string;
  now?: () => Date;
  createId?: () => string;
}

const emptyLedgerFile: LedgerFile = { version: 1, entries: [] };

const defaultCategoryOptions: LedgerCategoryOptions = {
  expense: [
    '식비',
    '카페·간식',
    '생활용품',
    '주거·관리비',
    '교통',
    '통신',
    '의료·건강',
    '교육',
    '쇼핑',
    '문화·여가',
    '경조사',
    '보험',
    '저축·투자',
    '기타',
  ],
  income: [
    '급여',
    '상여',
    '부수입',
    '용돈',
    '이자·배당',
    '환급',
    '중고판매',
    '기타',
  ],
};

export function createFileLedgerRepository({
  filePath,
  storage,
  now = () => new Date(),
  createId = randomUUID,
}: FileLedgerRepositoryOptions) {
  let writeQueue = Promise.resolve();

  async function getPageData(month: string): Promise<HouseholdLedgerPageData> {
    const file = await readLedgerFile(filePath, storage);
    const entries = file.entries
      .filter((entry) => entry.occurredOn.startsWith(`${month}-`))
      .sort(compareEntries);

    return {
      month,
      entries,
      summary: summarizeEntries(entries),
      categoryOptions: collectCategoryOptions(file.entries),
    };
  }

  function createEntry(values: LedgerEntryValues) {
    return mutate((file) => {
      const timestamp = now().toISOString();
      const entry: LedgerEntry = {
        id: createId(),
        ...values,
        memo: values.memo ?? null,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      file.entries.push(entry);
      return entry;
    });
  }

  function updateEntry(values: LedgerEntryValues & { id: string }) {
    return mutate((file) => {
      const index = file.entries.findIndex((entry) => entry.id === values.id);
      const current = file.entries[index];

      if (!current) {
        throw new Error('수정할 가계부 내역을 찾을 수 없습니다.');
      }

      const entry: LedgerEntry = {
        ...current,
        ...values,
        memo: values.memo ?? null,
        updatedAt: now().toISOString(),
      };
      file.entries[index] = entry;
      return entry;
    });
  }

  function deleteEntry(id: string) {
    return mutate((file) => {
      const index = file.entries.findIndex((entry) => entry.id === id);

      if (index === -1) {
        throw new Error('삭제할 가계부 내역을 찾을 수 없습니다.');
      }

      file.entries.splice(index, 1);
    });
  }

  function mutate<T>(change: (file: LedgerFile) => T | Promise<T>) {
    const operation = writeQueue.then(async () => {
      const file = await readLedgerFile(filePath, storage);
      const result = await change(file);
      const content = `${JSON.stringify(file, null, 2)}\n`;
      if (storage) await storage.write(content);
      else await writeLedgerFile(filePath, content);
      return result;
    });

    writeQueue = operation.then(
      () => undefined,
      () => undefined,
    );

    return operation;
  }

  return { getPageData, createEntry, updateEntry, deleteEntry };
}

function collectCategoryOptions(entries: LedgerEntry[]): LedgerCategoryOptions {
  return {
    income: mergeCategoryOptions(
      defaultCategoryOptions.income,
      entries.filter((entry) => entry.type === 'income'),
    ),
    expense: mergeCategoryOptions(
      defaultCategoryOptions.expense,
      entries.filter((entry) => entry.type === 'expense'),
    ),
  };
}

function mergeCategoryOptions(defaults: string[], entries: LedgerEntry[]) {
  const defaultSet = new Set(defaults);
  const customCategories = [...new Set(entries.map((entry) => entry.category))]
    .filter((category) => !defaultSet.has(category))
    .sort((left, right) => left.localeCompare(right, 'ko-KR'));

  return [...defaults, ...customCategories];
}

async function readLedgerFile(
  filePath: string,
  storage?: LedgerStorage,
): Promise<LedgerFile> {
  let content: string;

  try {
    content = storage ? await storage.read() : await readFile(filePath, 'utf8');
  } catch (error) {
    if (!storage && isNodeError(error) && error.code === 'ENOENT') {
      return structuredClone(emptyLedgerFile);
    }
    throw error;
  }

  try {
    const value = JSON.parse(content) as {
      version?: unknown;
      entries?: unknown;
    };

    if (value.version !== 1 || !Array.isArray(value.entries)) {
      throw new Error('unsupported ledger file');
    }

    return {
      version: 1,
      entries: ledgerEntrySchema.array().parse(value.entries),
    };
  } catch (error) {
    throw new Error('가계부 저장 파일의 형식이 올바르지 않습니다.', {
      cause: error,
    });
  }
}

export async function writeLedgerFile(filePath: string, content: string) {
  const directory = path.dirname(filePath);
  const temporaryPath = `${filePath}.${randomUUID()}.tmp`;

  await mkdir(directory, { recursive: true });

  try {
    await writeFile(temporaryPath, content, { mode: 0o600 });
    await rename(temporaryPath, filePath);
  } catch (error) {
    await unlink(temporaryPath).catch(() => undefined);
    throw error;
  }
}

function summarizeEntries(entries: LedgerEntry[]): LedgerSummary {
  const summary = entries.reduce(
    (total, entry) => {
      if (entry.type === 'income') total.incomeAmount += entry.amount;
      else total.expenseAmount += entry.amount;
      return total;
    },
    { incomeAmount: 0, expenseAmount: 0 },
  );

  return {
    ...summary,
    balanceAmount: summary.incomeAmount - summary.expenseAmount,
  };
}

function compareEntries(left: LedgerEntry, right: LedgerEntry) {
  return (
    right.occurredOn.localeCompare(left.occurredOn) ||
    right.updatedAt.localeCompare(left.updatedAt)
  );
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && 'code' in error;
}
