import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GET, PUT } from './route';

const mocks = vi.hoisted(() => ({
  getWeddingSettingsPageData: vi.fn(),
  saveWeddingSettings: vi.fn(),
  revalidatePath: vi.fn(),
}));
vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('~/application/wedding/settings', () => mocks);

const settings = {
  weddingDate: '2027-09-07',
  venue: '예식장',
  targetBudget: 30_000_000,
};

describe('/api/wedding/settings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getWeddingSettingsPageData.mockResolvedValue(settings);
    mocks.saveWeddingSettings.mockResolvedValue(settings);
  });
  it('reads settings', async () => {
    await expect((await GET()).json()).resolves.toEqual(settings);
  });
  it('saves normalized settings and refreshes Settings and Dashboard', async () => {
    const response = await PUT(
      request({ ...settings, targetBudget: '30000000' }),
    );
    expect(response.status).toBe(200);
    expect(mocks.saveWeddingSettings).toHaveBeenCalledWith(settings);
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/settings');
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/wedding/dashboard');
    await expect(response.json()).resolves.toEqual({
      ok: true,
      data: settings,
    });
  });
  it('clears all settings with empty form fields', async () => {
    await PUT(request({ weddingDate: '', venue: '', targetBudget: '' }));
    expect(mocks.saveWeddingSettings).toHaveBeenCalledWith({
      weddingDate: null,
      venue: null,
      targetBudget: null,
    });
  });
  it('rejects invalid input and malformed JSON before writing', async () => {
    expect((await PUT(request({ ...settings, targetBudget: -1 }))).status).toBe(
      400,
    );
    expect(
      (
        await PUT(
          new Request('http://localhost/api/wedding/settings', {
            method: 'PUT',
            body: '{',
          }),
        )
      ).status,
    ).toBe(400);
    expect(mocks.saveWeddingSettings).not.toHaveBeenCalled();
  });
  it('returns a recoverable error when storage fails, without revalidation', async () => {
    mocks.saveWeddingSettings.mockRejectedValue(
      new Error('private storage detail'),
    );
    const response = await PUT(request(settings));
    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain('private storage detail');
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
    mocks.getWeddingSettingsPageData.mockRejectedValue(new Error('bad file'));
    expect((await GET()).status).toBe(500);
  });
});

function request(input: unknown) {
  return new Request('http://localhost/api/wedding/settings', {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input),
  });
}
