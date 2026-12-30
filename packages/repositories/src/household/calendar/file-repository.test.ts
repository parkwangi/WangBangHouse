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
  it('shows ongoing and future events across months without finished events', async () => {
    const repository = createFileCalendarRepository({
      filePath: await createFilePath(),
    });
    const base = { scheduledOn: '2026-12-31', owner: 'shared' as const };
    await repository.createItem({
      ...base,
      title: '지난 일정',
      startTime: '08:00',
      endTime: '09:00',
    });
    await repository.createItem({
      ...base,
      title: '새해',
      scheduledOn: '2027-01-01',
    });
    await repository.createItem({
      ...base,
      title: '여행',
      scheduledOn: '2026-12-30',
      endsOn: '2027-01-02',
    });
    await repository.createItem({
      ...base,
      title: '약속',
      scheduledOn: '2027-01-03',
    });
    const items = await repository.getUpcoming('2026-12-31', '09:00', 2);
    expect(items.map((item) => item.title)).toEqual(['여행', '새해']);
  });

  it('lists a range once in each overlapping month and removes stale dates on edit', async () => {
    const repository = createFileCalendarRepository({
      filePath: await createFilePath(),
    });
    const trip = await repository.createItem({
      scheduledOn: '2026-12-31',
      endsOn: '2027-02-01',
      title: '여행',
      owner: 'shared',
    });
    for (const month of ['2026-12', '2027-01', '2027-02']) {
      expect((await repository.getPageData(month)).items).toEqual([trip]);
    }
    expect((await repository.getPageData('2027-03')).items).toEqual([]);
    await repository.updateItem({
      id: trip.id,
      scheduledOn: trip.scheduledOn,
      title: trip.title,
      owner: trip.owner,
    });
    expect((await repository.getPageData('2027-01')).items).toEqual([]);
  });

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
      owner: 'wang',
      title: '친구 만나기',
    });
    await repository.createItem({
      scheduledOn: '2026-08-28',
      startTime: '09:00',
      owner: 'yena',
      title: '정기 검진',
    });

    const page = await createFileCalendarRepository({ filePath }).getPageData(
      '2026-08',
    );
    expect(page.items.map((item) => item.title)).toEqual([
      '정기 검진',
      '친구 만나기',
    ]);
    expect(page.items.map((item) => item.owner)).toEqual(['yena', 'wang']);
  });

  it('loads older items as shared without rewriting the file on read', async () => {
    const filePath = await createFilePath();
    const legacy = JSON.stringify({
      version: 1,
      items: [
        {
          id: '00000000-0000-4000-8000-000000000001',
          scheduledOn: '2026-08-28',
          category: '약속',
          title: '외식',
          startTime: null,
          endTime: null,
          memo: '예약',
          createdAt: '2026-08-26T01:00:00.000Z',
          updatedAt: '2026-08-26T01:00:00.000Z',
        },
      ],
    });
    await writeFile(filePath, legacy);
    const repository = createFileCalendarRepository({ filePath });
    const page = await repository.getPageData('2026-08');
    expect(page.items[0]).toMatchObject({
      owner: 'shared',
      title: '외식',
      memo: '예약',
    });
    expect(page.items[0]).not.toHaveProperty('category');
    expect(await readFile(filePath, 'utf8')).toBe(legacy);
    await repository.createItem({
      scheduledOn: '2026-08-29',
      title: '산책',
      owner: 'wang',
    });
    expect(await readFile(filePath, 'utf8')).not.toContain('"category"');
    expect((await repository.getPageData('2026-08')).items[0]).toMatchObject({
      owner: 'shared',
      memo: '예약',
    });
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
        owner: 'shared',
        title: '외식',
      }),
      repository.createItem({
        scheduledOn: '2026-08-02',
        owner: 'shared',
        title: '청소',
      }),
    ]);
    await repository.updateItem({
      id: second.id,
      scheduledOn: second.scheduledOn,
      owner: 'wang',
      title: '대청소',
    });
    await repository.deleteItem(first.id);

    const page = await repository.getPageData('2026-08');
    expect(page.items).toHaveLength(1);
    expect(page.items[0]).toMatchObject({
      title: '대청소',
      owner: 'wang',
      memo: null,
    });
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
