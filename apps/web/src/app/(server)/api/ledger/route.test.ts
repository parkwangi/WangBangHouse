import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DELETE, GET, PATCH, POST, PUT } from './route';

const {
  changeLedgerOption,
  createLedgerEntry,
  deleteLedgerEntry,
  getLedgerPageData,
  revalidatePath,
  updateLedgerEntry,
} = vi.hoisted(() => ({
  changeLedgerOption: vi.fn(),
  createLedgerEntry: vi.fn(),
  deleteLedgerEntry: vi.fn(),
  getLedgerPageData: vi.fn(),
  revalidatePath: vi.fn(),
  updateLedgerEntry: vi.fn(),
}));

vi.mock('next/cache', () => ({ revalidatePath }));
vi.mock('~/application/household/ledger', () => ({
  changeLedgerOption,
  createLedgerEntry,
  deleteLedgerEntry,
  getLedgerPageData,
  updateLedgerEntry,
}));

const entry = {
  id: '1d299107-b61c-4db7-baa8-c1c24ba9a312',
  type: 'expense',
  occurredOn: '2026-08-25',
  category: '식비',
  title: '장보기',
  amount: 50_000,
  memo: null,
  createdAt: '2026-08-25T06:00:00.000Z',
  updatedAt: '2026-08-25T06:00:00.000Z',
};

describe('/api/ledger', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createLedgerEntry.mockResolvedValue(entry);
    updateLedgerEntry.mockResolvedValue(entry);
    deleteLedgerEntry.mockResolvedValue(undefined);
    getLedgerPageData.mockResolvedValue({
      month: '2026-08',
      entries: [entry],
      summary: {
        incomeAmount: 0,
        expenseAmount: 50_000,
        balanceAmount: -50_000,
      },
      categoryOptions: {
        income: ['급여'],
        expense: ['식비'],
        payment: ['현금'],
      },
    });
  });

  it('validates and trims option names before saving', async () => {
    const payload = { group: 'payment', action: 'add', name: '  카드  ' };
    changeLedgerOption.mockResolvedValue({ ok: true });
    expect(
      (await PATCH(jsonRequest('PATCH', { ...payload, name: '  ' }))).status,
    ).toBe(400);
    expect(
      (await PATCH(jsonRequest('PATCH', { ...payload, group: 'unknown' })))
        .status,
    ).toBe(400);
    expect(changeLedgerOption).not.toHaveBeenCalled();
    expect((await PATCH(jsonRequest('PATCH', payload))).status).toBe(200);
    expect(changeLedgerOption).toHaveBeenCalledWith({
      ...payload,
      name: '카드',
    });
    expect(revalidatePath).toHaveBeenCalledWith('/ledger/shared');
  });

  it('loads the requested month', async () => {
    const response = await GET(
      new Request('http://localhost/api/ledger?month=2026-08'),
    );

    expect(response.status).toBe(200);
    expect(getLedgerPageData).toHaveBeenCalledWith('2026-08');
    await expect(response.json()).resolves.toMatchObject({ month: '2026-08' });
  });

  it('rejects an invalid month before reading storage', async () => {
    const response = await GET(
      new Request('http://localhost/api/ledger?month=2026-13'),
    );

    expect(response.status).toBe(400);
    expect(getLedgerPageData).not.toHaveBeenCalled();
  });

  it('creates a validated entry and revalidates the ledger', async () => {
    const response = await POST(
      jsonRequest('POST', {
        type: 'expense',
        occurredOn: '2026-08-25',
        category: '식비',
        title: '장보기',
        amount: 50_000,
      }),
    );

    expect(response.status).toBe(200);
    expect(createLedgerEntry).toHaveBeenCalledWith({
      type: 'expense',
      occurredOn: '2026-08-25',
      category: '식비',
      title: '장보기',
      amount: 50_000,
    });
    expect(revalidatePath).toHaveBeenCalledWith('/ledger/shared');
  });

  it('updates and deletes entries through their validated IDs', async () => {
    const updateResponse = await PUT(
      jsonRequest('PUT', {
        id: entry.id,
        type: 'expense',
        occurredOn: '2026-08-25',
        category: '식비',
        title: '주말 장보기',
        amount: 60_000,
      }),
    );
    const deleteResponse = await DELETE(
      jsonRequest('DELETE', { id: entry.id }),
    );

    expect(updateResponse.status).toBe(200);
    expect(deleteResponse.status).toBe(200);
    expect(updateLedgerEntry).toHaveBeenCalledWith(
      expect.objectContaining({ id: entry.id, title: '주말 장보기' }),
    );
    expect(deleteLedgerEntry).toHaveBeenCalledWith(entry.id);
  });
});

function jsonRequest(method: string, body: unknown) {
  return new Request('http://localhost/api/ledger', {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}
