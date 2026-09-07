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
