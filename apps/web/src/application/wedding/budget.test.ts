import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  completeWeddingBudgetItemPayment,
  createWeddingBudgetItem,
} from './budget';

const repository = vi.hoisted(() => ({
  completeBudgetItemPayment: vi.fn(),
  createBudgetItem: vi.fn(),
  deleteBudgetItem: vi.fn(),
  getBudgetItems: vi.fn(),
  getBudgetSummary: vi.fn(),
  updateBudgetItem: vi.fn(),
}));
const contracts = vi.hoisted(() => ({
  readBudgetContract: vi.fn(),
  storeBudgetContract: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('@repo/repositories/wedding/budget', () => repository);
vi.mock('@repo/repositories/wedding/budget/contracts', () => contracts);

const input = {
  category: '예식장' as const,
  title: '예식장 계약',
  contractedAmount: 9_000_000,
  paidAmount: 1_000_000,
};

const budgetItem = {
  id: 'budget-item-id',
  vendorName: null,
  ...input,
  contractedOn: null,
  remainingAmount: 8_000_000,
  remainingDueOn: null,
  memo: null,
  contractId: null,
  contractFileName: null,
  createdAt: '2026-07-30T00:00:00.000Z',
  updatedAt: '2026-07-30T00:00:00.000Z',
};

describe('Wedding Budget application module', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    repository.createBudgetItem.mockResolvedValue(budgetItem);
  });

  it('returns the created item without touching contract storage when no file is provided', async () => {
    await expect(createWeddingBudgetItem(input)).resolves.toEqual(budgetItem);
    expect(contracts.storeBudgetContract).not.toHaveBeenCalled();
    expect(repository.deleteBudgetItem).not.toHaveBeenCalled();
  });

  it('returns contract metadata after storing an attached contract', async () => {
    const contractFile = new File(['contract'], 'contract.pdf', {
      type: 'application/pdf',
    });
    contracts.storeBudgetContract.mockResolvedValue({
      id: 'contract-id',
      original_file_name: 'contract.pdf',
    });

    await expect(
      createWeddingBudgetItem(input, contractFile),
    ).resolves.toMatchObject({
      id: 'budget-item-id',
      contractId: 'contract-id',
      contractFileName: 'contract.pdf',
    });
  });

  it('removes the created item when contract storage fails', async () => {
    const contractFile = new File(['contract'], 'contract.pdf', {
      type: 'application/pdf',
    });
    const storageError = new Error('contract storage failed');
    contracts.storeBudgetContract.mockRejectedValue(storageError);

    await expect(createWeddingBudgetItem(input, contractFile)).rejects.toBe(
      storageError,
    );
    expect(repository.deleteBudgetItem).toHaveBeenCalledWith('budget-item-id');
  });

  it('forwards payment completion to the repository seam', async () => {
    await completeWeddingBudgetItemPayment('budget-item-id');

    expect(repository.completeBudgetItemPayment).toHaveBeenCalledWith(
      'budget-item-id',
    );
  });
});
