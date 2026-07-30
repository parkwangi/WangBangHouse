import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getWeddingDashboardData } from './index';

const { getBudgetSummary, query } = vi.hoisted(() => ({
  getBudgetSummary: vi.fn(),
  query: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('../../db/pool', () => ({
  pool: {
    query,
  },
}));
vi.mock('../budget', () => ({
  getBudgetSummary,
}));

describe('getWeddingDashboardData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getBudgetSummary.mockResolvedValue({
      totalEstimatedAmount: 12_000_000,
      totalContractedAmount: 9_000_000,
      totalPaidAmount: 1_000_000,
      remainingAmount: 11_000_000,
    });
    query.mockResolvedValue({ rows: [] });
  });

  it('reuses the Budget Ledger summary including its remaining amount rule', async () => {
    await expect(getWeddingDashboardData()).resolves.toMatchObject({
      totalEstimatedAmount: 12_000_000,
      totalContractedAmount: 9_000_000,
      totalPaidAmount: 1_000_000,
      remainingAmount: 11_000_000,
    });

    expect(getBudgetSummary).toHaveBeenCalledOnce();
  });
});
