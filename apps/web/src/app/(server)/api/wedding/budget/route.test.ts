import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DELETE, GET, PATCH, POST, PUT } from './route';

const mocks = vi.hoisted(() => ({
  completeWeddingBudgetItemPayment: vi.fn(),
  createWeddingBudgetItem: vi.fn(),
  deleteWeddingBudgetItem: vi.fn(),
  getWeddingBudgetPageData: vi.fn(),
  revalidatePath: vi.fn(),
  updateWeddingBudgetItem: vi.fn(),
}));

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('~/application/wedding/budget', () => ({
  completeWeddingBudgetItemPayment: mocks.completeWeddingBudgetItemPayment,
  createWeddingBudgetItem: mocks.createWeddingBudgetItem,
  deleteWeddingBudgetItem: mocks.deleteWeddingBudgetItem,
  getWeddingBudgetPageData: mocks.getWeddingBudgetPageData,
  updateWeddingBudgetItem: mocks.updateWeddingBudgetItem,
}));

const item = {
  id: 'budget-item-id',
  vendorName: null,
  category: '예식장',
  title: '본식 대관',
  contractedAmount: 9_000_000,
  contractedOn: null,
  paidAmount: 1_000_000,
  remainingAmount: 8_000_000,
  remainingDueOn: null,
  memo: null,
  contractId: null,
  contractFileName: null,
  createdAt: '2026-09-04T00:00:00.000Z',
  updatedAt: '2026-09-04T00:00:00.000Z',
};

describe('/api/wedding/budget', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.completeWeddingBudgetItemPayment.mockResolvedValue(item);
    mocks.createWeddingBudgetItem.mockResolvedValue(item);
    mocks.deleteWeddingBudgetItem.mockResolvedValue(undefined);
    mocks.getWeddingBudgetPageData.mockResolvedValue({
      items: [item],
      summary: {
        totalContractedAmount: 9_000_000,
        totalPaidAmount: 1_000_000,
        remainingAmount: 8_000_000,
      },
    });
    mocks.updateWeddingBudgetItem.mockResolvedValue(item);
  });

  it('loads Budget Ledger data', async () => {
    const response = await GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ items: [item] });
  });

  it('creates a validated item and revalidates Budget and Dashboard', async () => {
    const response = await POST(
      jsonRequest('POST', {
        category: '예식장',
        title: '본식 대관',
        contractedAmount: 9_000_000,
        paidAmount: 1_000_000,
      }),
    );

    expect(response.status).toBe(200);
    expect(mocks.createWeddingBudgetItem).toHaveBeenCalledWith(
      {
        category: '예식장',
        title: '본식 대관',
        contractedAmount: 9_000_000,
        paidAmount: 1_000_000,
      },
      undefined,
    );
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/wedding/budget');
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/wedding/dashboard');
  });

  it('accepts a contract when optional multipart fields are absent', async () => {
    const formData = new FormData();
    formData.set('category', '예식장');
    formData.set('title', '본식 대관');
    formData.set('contractedAmount', '9000000');
    formData.set('paidAmount', '1000000');
    const contract = new File(['contract'], 'contract.pdf', {
      type: 'application/pdf',
    });
    formData.set('contractFile', contract);

    const response = await POST(
      new Request('http://localhost/api/wedding/budget', {
        method: 'POST',
        body: formData,
      }),
    );

    expect(response.status).toBe(200);
    expect(mocks.createWeddingBudgetItem).toHaveBeenCalledWith(
      expect.objectContaining({ title: '본식 대관' }),
      expect.objectContaining({ name: 'contract.pdf' }),
    );
  });

  it('rejects an amount paid above the contracted amount', async () => {
    const response = await POST(
      jsonRequest('POST', {
        category: '예식장',
        title: '본식 대관',
        contractedAmount: 1_000_000,
        paidAmount: 1_000_001,
      }),
    );

    expect(response.status).toBe(400);
    expect(mocks.createWeddingBudgetItem).not.toHaveBeenCalled();
  });

  it('updates, completes payment, and deletes through validated IDs', async () => {
    const updateResponse = await PUT(
      jsonRequest('PUT', {
        budgetItemId: item.id,
        category: '예식장',
        title: '본식 대관 변경',
        contractedAmount: 9_000_000,
        paidAmount: 2_000_000,
      }),
    );
    const paymentResponse = await PATCH(
      jsonRequest('PATCH', { budgetItemId: item.id }),
    );
    const deleteResponse = await DELETE(
      jsonRequest('DELETE', { budgetItemId: item.id }),
    );

    expect(updateResponse.status).toBe(200);
    expect(paymentResponse.status).toBe(200);
    expect(deleteResponse.status).toBe(200);
    expect(mocks.updateWeddingBudgetItem).toHaveBeenCalledWith(
      expect.objectContaining({
        budgetItemId: item.id,
        title: '본식 대관 변경',
      }),
    );
    expect(mocks.completeWeddingBudgetItemPayment).toHaveBeenCalledWith(
      item.id,
    );
    expect(mocks.deleteWeddingBudgetItem).toHaveBeenCalledWith(item.id);
  });
});

function jsonRequest(method: string, body: unknown) {
  return new Request('http://localhost/api/wedding/budget', {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}
