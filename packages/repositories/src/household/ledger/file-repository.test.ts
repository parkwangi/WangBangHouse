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

  it('imports legacy categories, renames across months and keeps removed labels on old records', async () => {
    const filePath = await createFilePath();
    const repo = createFileLedgerRepository({ filePath });
    const base = {
      category: '여행',
      amount: 500,
      type: 'expense' as const,
      occurredOn: '2026-08-01',
      title: '표',
    };
    const legacy = await repo.createEntry(base);
    await writeFile(
      filePath,
      JSON.stringify({ version: 1, entries: [legacy] }),
    );
    expect(
      (await repo.getPageData('2026-09')).categoryOptions.expense,
    ).toContain('여행');
    await repo.createEntry({ ...base, type: 'income' });
    await repo.createEntry({
      ...base,
      occurredOn: '2026-09-01',
      paymentMethod: '체크카드',
    });
    await repo.changeOption({
      group: 'expense',
      action: 'rename',
      name: '여행',
      newName: '휴가',
    });
    await repo.changeOption({
      group: 'expense',
      action: 'remove',
      name: '휴가',
    });
    await repo.updateEntry({
      ...base,
      id: legacy.id,
      category: '휴가',
      title: '승차권',
    });
    const august = await repo.getPageData('2026-08');
    expect(august.entries.find((e) => e.id === legacy.id)?.category).toBe(
      '휴가',
    );
    expect(august.entries.find((e) => e.type === 'income')?.category).toBe(
      '여행',
    );
    const september = await createFileLedgerRepository({
      filePath,
    }).getPageData('2026-09');
    expect(september.categoryOptions.expense).not.toContain('휴가');
    expect(september.entries[0]).toMatchObject({
      category: '휴가',
      paymentMethod: '체크카드',
    });
  });

  it('manages payment methods, rejects duplicates and clears an optional payment', async () => {
    const filePath = await createFilePath();
    const repo = createFileLedgerRepository({ filePath });
    const add = { group: 'payment', action: 'add', name: '가족카드' } as const;
    const [a, b] = await Promise.all([
      repo.changeOption(add),
      repo.changeOption(add),
    ]);
    expect(a.ok).toBe(true);
    expect(b.ok).toBe(false);
    const values = {
      category: '교통',
      type: 'expense' as const,
      title: '버스',
      amount: 1500,
      occurredOn: '2026-02-01',
    };
    const entry = await repo.createEntry({
      ...values,
      paymentMethod: add.name,
    });
    await repo.changeOption({ ...add, action: 'rename', newName: '교통카드' });
    await repo.changeOption({
      group: 'payment',
      action: 'remove',
      name: '교통카드',
    });
    const page = await repo.getPageData('2026-02');
    expect(page.entries[0]?.paymentMethod).toBe('교통카드');
    expect(page.categoryOptions.payment).not.toContain('교통카드');
    await repo.updateEntry({ ...values, id: entry.id });
    expect(
      (await repo.getPageData('2026-02')).entries[0]?.paymentMethod,
    ).toBeUndefined();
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
