import { expect, it, vi } from 'vitest';

import { DELETE, GET, PATCH, POST, PUT } from './route';

vi.mock('~/application/household/private-ledger', () => ({
  ledgerAccess: () => ({ authorize: () => null }),
}));

const context = { params: Promise.resolve({ owner: 'wang' }) };
it('denies every private record operation before parsing or returning data', async () => {
  for (const [method, handler] of Object.entries({ GET, POST, PUT, DELETE })) {
    const response = await handler(
      new Request('http://localhost/api/ledger/wang?month=2026-12', { method }),
      context,
    );
    expect(response.status).toBe(401);
    expect(response.headers.get('cache-control')).toContain('no-store');
  }
});
it('rejects an unknown owner and invalid setup credentials', async () => {
  const request = new Request('http://localhost/api/ledger/wang', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'setup', password: '123' }),
  });
  expect(
    (await PATCH(request, { params: Promise.resolve({ owner: 'other' }) }))
      .status,
  ).toBe(404);
  expect((await PATCH(request, context)).status).toBe(400);
});

it('requires an unlocked session for option changes', async () => {
  const response = await PATCH(
    new Request('http://localhost/api/ledger/wang', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        action: 'add',
        group: 'income',
        name: '기타 수입',
      }),
    }),
    context,
  );
  expect(response.status).toBe(401);
  expect(response.headers.get('cache-control')).toContain('no-store');
});
