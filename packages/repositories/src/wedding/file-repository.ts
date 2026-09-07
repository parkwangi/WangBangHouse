import 'server-only';

import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';

import type { BudgetItem } from '@repo/api/wedding/budget/types';
import type { WeddingScheduleItem } from '@repo/api/wedding/plan/types';
import type { WeddingSettings } from '@repo/api/wedding/settings/types';
import {
  budgetItemSchema,
  weddingBudgetCategorySchema,
} from '@repo/api/wedding/budget/schema';
import { weddingScheduleItemSchema } from '@repo/api/wedding/plan/schema';
import {
  emptyWeddingSettings,
  weddingSettingsSchema,
} from '@repo/api/wedding/settings/schema';

const budgetContractMetadataSchema = z.object({
  id: z.string(),
  budgetItemId: z.string(),
  storagePath: z.string(),
  originalFileName: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number(),
  createdAt: z.string(),
});

export type BudgetContractMetadata = z.infer<
  typeof budgetContractMetadataSchema
>;

export interface WeddingFile {
  version: 1;
  settings: WeddingSettings;
  scheduleItems: WeddingScheduleItem[];
  budgetItems: BudgetItem[];
  contracts: BudgetContractMetadata[];
}

interface WeddingFileRepositoryOptions {
  filePath: string;
}

const emptyWeddingFile: WeddingFile = {
  version: 1,
  settings: emptyWeddingSettings,
  scheduleItems: [],
  budgetItems: [],
  contracts: [],
};

export function createWeddingFileRepository({
  filePath,
}: WeddingFileRepositoryOptions) {
  let writeQueue = Promise.resolve();

  function read() {
    return readWeddingFile(filePath);
  }

  function mutate<T>(change: (file: WeddingFile) => T | Promise<T>) {
    const operation = writeQueue.then(async () => {
      const file = await readWeddingFile(filePath);
      const result = await change(file);
      await writeWeddingFile(filePath, file);
      return result;
    });

    writeQueue = operation.then(
      () => undefined,
      () => undefined,
    );

    return operation;
  }

  return { read, mutate };
}

const weddingFilePath = path.join(
  process.cwd(),
  'storage',
  'local',
  'wedding.json',
);

export const weddingFileRepository = createWeddingFileRepository({
  filePath: weddingFilePath,
});

async function readWeddingFile(filePath: string): Promise<WeddingFile> {
  let content: string;

  try {
    content = await readFile(filePath, 'utf8');
  } catch (error) {
    if (isNodeError(error) && error.code === 'ENOENT') {
      return structuredClone(emptyWeddingFile);
    }
    throw error;
  }

  try {
    const value = JSON.parse(content) as Record<string, unknown>;

    if (value.version !== 1) throw new Error('unsupported wedding file');

    return {
      version: 1,
      settings: weddingSettingsSchema.parse(
        value.settings === undefined ? emptyWeddingSettings : value.settings,
      ),
      scheduleItems: weddingScheduleItemSchema
        .array()
        .parse(value.scheduleItems),
      budgetItems: budgetItemSchema
        .array()
        .parse(
          Array.isArray(value.budgetItems)
            ? value.budgetItems.map(migrateBudgetItem)
            : value.budgetItems,
        ),
      contracts: budgetContractMetadataSchema
        .array()
        .parse(value.contracts ?? migrateContractDocuments(value.documents)),
    };
  } catch (error) {
    throw new Error('Wedding 저장 파일의 형식이 올바르지 않습니다.', {
      cause: error,
    });
  }
}

function migrateBudgetItem(value: unknown) {
  if (!isRecord(value)) return value;

  return {
    ...value,
    category: weddingBudgetCategorySchema.safeParse(value.category).success
      ? value.category
      : '기타',
    vendorName: typeof value.vendorName === 'string' ? value.vendorName : null,
    contractedAmount:
      typeof value.contractedAmount === 'number'
        ? value.contractedAmount
        : typeof value.estimatedAmount === 'number'
          ? value.estimatedAmount
          : value.contractedAmount,
    paidAmount: typeof value.paidAmount === 'number' ? value.paidAmount : 0,
    remainingDueOn:
      typeof value.remainingDueOn === 'string'
        ? value.remainingDueOn
        : typeof value.nextPaymentDueDate === 'string'
          ? value.nextPaymentDueDate
          : null,
    contractId:
      typeof value.contractId === 'string'
        ? value.contractId
        : typeof value.contractDocumentId === 'string'
          ? value.contractDocumentId
          : null,
  };
}

function migrateContractDocuments(value: unknown) {
  if (!Array.isArray(value)) return [];

  return value.flatMap((document) => {
    if (
      !isRecord(document) ||
      document.documentType !== 'contract' ||
      typeof document.id !== 'string' ||
      typeof document.relatedId !== 'string' ||
      typeof document.storagePath !== 'string' ||
      typeof document.originalFileName !== 'string'
    ) {
      return [];
    }

    return [
      {
        id: document.id,
        budgetItemId: document.relatedId,
        storagePath: document.storagePath,
        originalFileName: document.originalFileName,
        mimeType:
          typeof document.mimeType === 'string'
            ? document.mimeType
            : 'application/octet-stream',
        sizeBytes:
          typeof document.sizeBytes === 'number' ? document.sizeBytes : 0,
        createdAt:
          typeof document.createdAt === 'string'
            ? document.createdAt
            : new Date(0).toISOString(),
      },
    ];
  });
}

async function writeWeddingFile(filePath: string, file: WeddingFile) {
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

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && 'code' in error;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
