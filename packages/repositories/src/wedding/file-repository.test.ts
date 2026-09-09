import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createWeddingFileRepository } from './file-repository';

vi.mock('server-only', () => ({}));

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(
    temporaryDirectories
      .splice(0)
      .map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe('Wedding file repository', () => {
  it('reads files without settings without overwriting the original', async () => {
    const filePath = await createTemporaryFilePath();
    const content = JSON.stringify({
      version: 1,
      scheduleItems: [createScheduleItem('existing')],
      budgetItems: [],
      contracts: [],
    });
    await writeFile(filePath, content);
    const repository = createWeddingFileRepository({ filePath });
    await expect(repository.read()).resolves.toMatchObject({
      scheduleItems: [{ id: 'existing' }],
    });
    expect(await readFile(filePath, 'utf8')).toBe(content);
  });

  it('ignores retired settings and preserves active data through the next write', async () => {
    const filePath = await createTemporaryFilePath();
    const budgetItem = {
      id: 'budget-1',
      title: '본식',
      category: '예식장',
      vendorName: '예식장',
      contractedAmount: 1000000,
      paidAmount: 100000,
      remainingAmount: 900000,
      contractedOn: null,
      contractFileName: '계약서.pdf',
      remainingDueOn: '2027-05-29',
      contractId: 'contract-1',
      memo: null,
      createdAt: '2026-09-02T00:00:00.000Z',
      updatedAt: '2026-09-02T00:00:00.000Z',
    };
    const contract = {
      id: 'contract-1',
      budgetItemId: 'budget-1',
      storagePath: 'contract.pdf',
      originalFileName: '계약서.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 100,
      createdAt: '2026-09-02T00:00:00.000Z',
    };
    const content = JSON.stringify({
      version: 1,
      settings: {
        weddingDate: '2027-09-07',
        venue: '예식장',
        targetBudget: 30000000,
      },
      scheduleItems: [createScheduleItem('existing')],
      budgetItems: [budgetItem],
      contracts: [contract],
    });
    await writeFile(filePath, content);
    const repository = createWeddingFileRepository({ filePath });
    const savedFile = await repository.read();
    expect(savedFile).not.toHaveProperty('settings');
    expect(await readFile(filePath, 'utf8')).toBe(content);
    await repository.mutate((file) => {
      file.scheduleItems.push(createScheduleItem('new'));
    });
    const reopened = createWeddingFileRepository({ filePath });
    await expect(reopened.read()).resolves.toEqual({
      version: 1,
      scheduleItems: [
        createScheduleItem('existing'),
        createScheduleItem('new'),
      ],
      budgetItems: [budgetItem],
      contracts: [contract],
    });
  });

  it('preserves corrupt active data on a failed mutation', async () => {
    const filePath = await createTemporaryFilePath();
    const content = JSON.stringify({
      version: 1,
      scheduleItems: [],
      budgetItems: [{ id: 'invalid' }],
      contracts: [],
    });
    await writeFile(filePath, content);
    const repository = createWeddingFileRepository({ filePath });
    await expect(
      repository.mutate((file) => {
        file.budgetItems = [];
      }),
    ).rejects.toThrow('형식이 올바르지 않습니다');
    expect(await readFile(filePath, 'utf8')).toBe(content);
  });

  it('serializes concurrent writes and replaces the complete file', async () => {
    const filePath = await createTemporaryFilePath();
    const repository = createWeddingFileRepository({ filePath });

    await Promise.all([
      repository.mutate((file) => {
        file.scheduleItems.push(createScheduleItem('schedule-1'));
      }),
      repository.mutate((file) => {
        file.scheduleItems.push(createScheduleItem('schedule-2'));
      }),
    ]);

    await expect(repository.read()).resolves.toMatchObject({
      version: 1,
      scheduleItems: [{ id: 'schedule-1' }, { id: 'schedule-2' }],
    });
    expect(JSON.parse(await readFile(filePath, 'utf8'))).toMatchObject({
      version: 1,
    });
  });

  it('rejects a malformed file instead of returning partial data', async () => {
    const filePath = await createTemporaryFilePath();
    await writeFile(filePath, '{"version":1,"vendors":[]}', 'utf8');
    const repository = createWeddingFileRepository({ filePath });

    await expect(repository.read()).rejects.toThrow(
      'Wedding 저장 파일의 형식이 올바르지 않습니다.',
    );
  });
});

async function createTemporaryFilePath() {
  const directory = await mkdtemp(path.join(tmpdir(), 'wedding-file-'));
  temporaryDirectories.push(directory);
  return path.join(directory, 'wedding.json');
}

function createScheduleItem(id: string) {
  return {
    id,
    title: '일정',
    category: '기타',
    scheduledDate: '2026-09-02',
    memo: null,
    createdAt: '2026-09-02T00:00:00.000Z',
    updatedAt: '2026-09-02T00:00:00.000Z',
  };
}
