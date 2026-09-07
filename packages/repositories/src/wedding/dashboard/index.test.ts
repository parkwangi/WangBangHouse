import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getWeddingDashboardData } from './index';

const { getBudgetItems, getWeddingScheduleItems, getWeddingSettings } =
  vi.hoisted(() => ({
    getBudgetItems: vi.fn(),
    getWeddingScheduleItems: vi.fn(),
    getWeddingSettings: vi.fn(),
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
vi.mock('../settings', () => ({ getWeddingSettings }));

describe('getWeddingDashboardData', () => {
  beforeEach(() => {
    getWeddingSettings.mockResolvedValue({
      weddingDate: null,
      venue: null,
      targetBudget: null,
    });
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

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps unknown date and budget progress empty', async () => {
    await expect(getWeddingDashboardData()).resolves.toMatchObject({
      weddingDday: null,
      budgetProgressPercent: null,
      budgetAvailableAmount: null,
    });
  });

  it.each([
    ['2026-09-07T14:59:59Z', 1],
    ['2026-09-07T15:00:00Z', 0],
    ['2026-09-08T15:00:00Z', -1],
  ])('uses the Korean day boundary at %s', async (now, weddingDday) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(now));
    getWeddingSettings.mockResolvedValue({
      weddingDate: '2026-09-08',
      venue: '예식장',
      targetBudget: 10_000_000,
    });
    await expect(getWeddingDashboardData()).resolves.toMatchObject({
      weddingDday,
      budgetProgressPercent: 90,
      budgetAvailableAmount: 1_000_000,
    });
  });

  it('shows over-budget amounts without clamping the actual percentage', async () => {
    getWeddingSettings.mockResolvedValue({
      weddingDate: null,
      venue: null,
      targetBudget: 6_000_000,
    });
    await expect(getWeddingDashboardData()).resolves.toMatchObject({
      budgetProgressPercent: 150,
      budgetAvailableAmount: -3_000_000,
    });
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
