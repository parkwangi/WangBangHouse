import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createFileCalendarRepository } from './file-repository';

vi.mock('server-only', () => ({}));

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(
    temporaryDirectories
      .splice(0)
      .map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe('file Household Calendar repository', () => {
  it('persists and orders schedule items for the selected month', async () => {
    const filePath = await createFilePath();
    let id = 0;
    const repository = createFileCalendarRepository({
      filePath,
      now: () => new Date('2026-08-26T01:00:00.000Z'),
      createId: () =>
        `00000000-0000-4000-8000-${String(++id).padStart(12, '0')}`,
    });

    await repository.createItem({
      scheduledOn: '2026-08-28',
      startTime: '14:00',
      category: '약속',
      title: '친구 만나기',
    });
    await repository.createItem({
      scheduledOn: '2026-08-28',
      startTime: '09:00',
      category: '병원',
      title: '정기 검진',
    });

    const page = await createFileCalendarRepository({ filePath }).getPageData(
      '2026-08',
    );
    expect(page.items.map((item) => item.title)).toEqual([
      '정기 검진',
      '친구 만나기',
    ]);
    expect(page.categoryOptions).toContain('약속');
  });

  it('serializes writes and supports update and delete', async () => {
    const filePath = await createFilePath();
    let id = 0;
    const repository = createFileCalendarRepository({
      filePath,
      createId: () =>
        `00000000-0000-4000-8000-${String(++id).padStart(12, '0')}`,
    });
    const [first, second] = await Promise.all([
      repository.createItem({
        scheduledOn: '2026-08-01',
        category: '가족',
        title: '외식',
      }),
      repository.createItem({
        scheduledOn: '2026-08-02',
        category: '집안일',
        title: '청소',
      }),
    ]);
    await repository.updateItem({
      id: second.id,
      scheduledOn: second.scheduledOn,
      category: second.category,
      title: '대청소',
    });
    await repository.deleteItem(first.id);

    const page = await repository.getPageData('2026-08');
    expect(page.items).toHaveLength(1);
    expect(page.items[0]).toMatchObject({ title: '대청소', memo: null });
  });

  it('reports corrupt storage without replacing it', async () => {
    const filePath = await createFilePath();
    await writeFile(filePath, '{broken', 'utf8');
    const repository = createFileCalendarRepository({ filePath });
    await expect(repository.getPageData('2026-08')).rejects.toThrow(
      '일정 저장 파일의 형식이 올바르지 않습니다.',
    );
    await expect(readFile(filePath, 'utf8')).resolves.toBe('{broken');
  });
});

async function createFilePath() {
  const directory = await mkdtemp(
    path.join(os.tmpdir(), 'wang-bang-calendar-'),
  );
  temporaryDirectories.push(directory);
  return path.join(directory, 'calendar.json');
}
