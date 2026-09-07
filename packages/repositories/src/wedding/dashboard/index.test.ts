import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getWeddingDashboardData } from './index';

const { getBudgetItems, getWeddingScheduleItems } = vi.hoisted(() => ({
  getBudgetItems: vi.fn(),
  getWeddingScheduleItems: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('../budget', () => ({
  getBudgetItems,
  summarizeBudgetItems: () => ({
    totalContractedAmount: 9_000_000,
    totalPaidAmount: 1_000_000,
    remainingAmount: 8_000_000,
  }),
}));
vi.mock('../plan', () => ({ getWeddingScheduleItems }));

describe('getWeddingDashboardData', () => {
  beforeEach(() => {
    getWeddingScheduleItems.mockResolvedValue([]);
    getBudgetItems.mockResolvedValue([
      {
        id: 'budget-item-id',
        title: '본식 대관',
        category: '예식장',
        vendorName: '행복웨딩홀',
        contractedAmount: 9_000_000,
        paidAmount: 1_000_000,
        remainingAmount: 8_000_000,
        remainingDueOn: '2026-10-01',
      },
    ]);
  });

  it('derives the financial summary from Budget Items', async () => {
    await expect(getWeddingDashboardData()).resolves.toMatchObject({
      totalContractedAmount: 9_000_000,
      totalPaidAmount: 1_000_000,
      remainingAmount: 8_000_000,
    });
  });

  it('shows unpaid balances with due dates', async () => {
    await expect(getWeddingDashboardData()).resolves.toMatchObject({
      upcomingBalances: [
        {
          id: 'budget-item-id',
          title: '본식 대관',
          vendorName: '행복웨딩홀',
          dueOn: '2026-10-01',
          remainingAmount: 8_000_000,
        },
      ],
    });
  });
});
