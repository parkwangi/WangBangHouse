import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createWeddingBudgetItem } from './budget';

const {
  createBudgetItem,
  deleteBudgetItem,
  getBudgetItems,
  getBudgetSummary,
  readBudgetContract,
  storeBudgetContract,
} = vi.hoisted(() => ({
  createBudgetItem: vi.fn(),
  deleteBudgetItem: vi.fn(),
  getBudgetItems: vi.fn(),
  getBudgetSummary: vi.fn(),
  readBudgetContract: vi.fn(),
  storeBudgetContract: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('@repo/repositories/wedding/budget', () => ({
  createBudgetItem,
  deleteBudgetItem,
  getBudgetItems,
  getBudgetSummary,
}));
vi.mock('@repo/repositories/wedding/budget/contracts', () => ({
  readBudgetContract,
  storeBudgetContract,
}));

const input = {
  category: '예식장',
  title: '예식장 계약',
  estimatedAmount: 10_000_000,
  contractedAmount: 9_000_000,
  paidAmount: 1_000_000,
};

const budgetItem = {
  id: 'budget-item-id',
  vendorId: null,
  ...input,
  paymentDueDate: null,
  balanceDueDate: null,
  memo: null,
  contractDocumentId: null,
  contractFileName: null,
  createdAt: '2026-07-30T00:00:00.000Z',
  updatedAt: '2026-07-30T00:00:00.000Z',
};

describe('createWeddingBudgetItem', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createBudgetItem.mockResolvedValue(budgetItem);
  });

  it('returns the created item without touching contract storage when no file is provided', async () => {
    await expect(createWeddingBudgetItem(input)).resolves.toEqual(budgetItem);

    expect(storeBudgetContract).not.toHaveBeenCalled();
    expect(deleteBudgetItem).not.toHaveBeenCalled();
  });

  it('returns contract metadata after storing an attached contract', async () => {
    const contractFile = new File(['contract'], 'contract.pdf', {
      type: 'application/pdf',
    });
    storeBudgetContract.mockResolvedValue({
      id: 'document-id',
      original_file_name: 'contract.pdf',
    });

    await expect(
      createWeddingBudgetItem(input, contractFile),
    ).resolves.toMatchObject({
      id: 'budget-item-id',
      contractDocumentId: 'document-id',
      contractFileName: 'contract.pdf',
    });

    expect(storeBudgetContract).toHaveBeenCalledWith(
      'budget-item-id',
      contractFile,
    );
    expect(deleteBudgetItem).not.toHaveBeenCalled();
  });

  it('removes the created item when contract storage fails', async () => {
    const contractFile = new File(['contract'], 'contract.pdf', {
      type: 'application/pdf',
    });
    const storageError = new Error('contract storage failed');
    storeBudgetContract.mockRejectedValue(storageError);

    await expect(createWeddingBudgetItem(input, contractFile)).rejects.toBe(
      storageError,
    );

    expect(deleteBudgetItem).toHaveBeenCalledWith('budget-item-id');
  });
});
