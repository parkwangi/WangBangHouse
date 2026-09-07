import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  completeBudgetItemPayment,
  createBudgetItem,
  getBudgetItems,
} from './index';

const { weddingFile, weddingFileRepository } = vi.hoisted(() => {
  const file = {
    version: 1 as const,
    scheduleItems: [],
    budgetItems: [],
    contracts: [],
  };
  return {
    weddingFile: file,
    weddingFileRepository: {
      read: vi.fn(() => Promise.resolve(structuredClone(file))),
      mutate: vi.fn((change: (value: typeof file) => unknown) =>
        Promise.resolve().then(() => change(file)),
      ),
    },
  };
});

vi.mock('server-only', () => ({}));
vi.mock('../file-repository', () => ({ weddingFileRepository }));

describe('Wedding Budget file repository', () => {
  beforeEach(() => {
    weddingFile.budgetItems.length = 0;
  });

  it('derives the remaining balance from the paid contract deposit', async () => {
    await createBudgetItem({
      category: '예식장',
      title: '본식 대관',
      vendorName: '행복웨딩홀',
      contractedAmount: 9_000_000,
      paidAmount: 1_000_000,
      remainingDueOn: '2026-10-01',
    });

    await expect(getBudgetItems()).resolves.toMatchObject([
      {
        paidAmount: 1_000_000,
        vendorName: '행복웨딩홀',
        remainingAmount: 8_000_000,
        remainingDueOn: '2026-10-01',
      },
    ]);
  });

  it('rejects a paid amount greater than the contracted amount', async () => {
    await expect(
      createBudgetItem({
        category: '예식장',
        title: '본식 대관',
        contractedAmount: 1_000_000,
        paidAmount: 1_000_001,
      }),
    ).rejects.toThrow('초과할 수 없습니다');
  });

  it('marks the whole remaining balance as paid', async () => {
    const item = await createBudgetItem({
      category: '예식장',
      title: '본식 대관',
      contractedAmount: 9_000_000,
      paidAmount: 1_000_000,
      remainingDueOn: '2026-10-01',
    });

    await expect(completeBudgetItemPayment(item.id)).resolves.toMatchObject({
      paidAmount: 9_000_000,
      remainingAmount: 0,
      remainingDueOn: null,
    });
  });
});
