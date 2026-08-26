import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createFileLedgerRepository } from './file-repository';

vi.mock('server-only', () => ({}));

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(
    temporaryDirectories
      .splice(0)
      .map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe('file Household Ledger repository', () => {
  it('persists entries and derives the selected month summary', async () => {
    const filePath = await createFilePath();
    const repository = createFileLedgerRepository({
      filePath,
      now: () => new Date('2026-08-25T06:00:00.000Z'),
      createId: () => '1d299107-b61c-4db7-baa8-c1c24ba9a312',
    });

    await repository.createEntry({
      type: 'income',
      occurredOn: '2026-08-24',
      category: '급여',
      title: '월급',
      amount: 3_000_000,
    });

    const restartedRepository = createFileLedgerRepository({ filePath });

    const page = await restartedRepository.getPageData('2026-08');

    expect(page).toMatchObject({
      month: '2026-08',
      entries: [
        expect.objectContaining({
          id: '1d299107-b61c-4db7-baa8-c1c24ba9a312',
          memo: null,
          title: '월급',
        }),
      ],
      summary: {
        incomeAmount: 3_000_000,
        expenseAmount: 0,
        balanceAmount: 3_000_000,
      },
    });
    expect(page.categoryOptions.income).toContain('급여');
    expect(page.categoryOptions.income).toContain('부수입');
    expect(page.categoryOptions.income).toContain('환급');
    expect(page.categoryOptions.expense).toContain('식비');
    expect(page.categoryOptions.expense).toContain('주거·관리비');
    expect(page.categoryOptions.expense).toContain('교통');
  });

  it('serializes concurrent writes and supports update and delete', async () => {
    const filePath = await createFilePath();
    let nextId = 0;
    const repository = createFileLedgerRepository({
      filePath,
      createId: () =>
        nextId++ === 0
          ? '96dc677a-7884-4aec-bae3-b03140b40100'
          : 'c0e9b25c-5c9d-4c02-989b-294df662e8b9',
    });

    const [income, expense] = await Promise.all([
      repository.createEntry({
        type: 'income',
        occurredOn: '2026-08-01',
        category: '기타 수입',
        title: '환급',
        amount: 100_000,
      }),
      repository.createEntry({
        type: 'expense',
        occurredOn: '2026-08-02',
        category: '식비',
        title: '장보기',
        amount: 50_000,
      }),
    ]);

    await repository.updateEntry({
      ...expense,
      title: '주말 장보기',
      amount: 60_000,
      memo: undefined,
    });
    await repository.deleteEntry(income.id);

    const page = await repository.getPageData('2026-08');
    expect(page.entries).toHaveLength(1);
    expect(page.entries[0]).toMatchObject({
      id: expense.id,
      title: '주말 장보기',
      memo: null,
    });
    expect(page.summary).toEqual({
      incomeAmount: 0,
      expenseAmount: 60_000,
      balanceAmount: -60_000,
    });
  });

  it('reports corrupt storage instead of discarding it', async () => {
    const filePath = await createFilePath();
    await writeFile(filePath, '{not-json', 'utf8');
    const repository = createFileLedgerRepository({ filePath });

    await expect(repository.getPageData('2026-08')).rejects.toThrow(
      '가계부 저장 파일의 형식이 올바르지 않습니다.',
    );
    await expect(readFile(filePath, 'utf8')).resolves.toBe('{not-json');
  });

  it('reuses custom categories across different months', async () => {
    const filePath = await createFilePath();
    const repository = createFileLedgerRepository({ filePath });

    await repository.createEntry({
      type: 'expense',
      occurredOn: '2026-07-10',
      category: '반려동물',
      title: '예방접종',
      amount: 30_000,
    });

    const augustPage = await repository.getPageData('2026-08');

    expect(augustPage.entries).toEqual([]);
    expect(augustPage.categoryOptions.expense).toContain('반려동물');
  });
});

async function createFilePath() {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'wang-bang-ledger-'));
  temporaryDirectories.push(directory);
  return path.join(directory, 'ledger.json');
}
