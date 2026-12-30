import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DELETE, GET, POST, PUT } from './route';

const mocks = vi.hoisted(() => ({
  createScheduleItem: vi.fn(),
  deleteScheduleItem: vi.fn(),
  getCalendarPageData: vi.fn(),
  updateScheduleItem: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock('next/cache', () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock('~/application/household/calendar', () => ({
  createScheduleItem: mocks.createScheduleItem,
  deleteScheduleItem: mocks.deleteScheduleItem,
  getCalendarPageData: mocks.getCalendarPageData,
  updateScheduleItem: mocks.updateScheduleItem,
}));

const item = {
  id: '00000000-0000-4000-8000-000000000001',
  scheduledOn: '2026-08-26',
  startTime: '10:00',
  endTime: null,
  owner: 'wang',
  title: '은행 방문',
  memo: null,
  createdAt: '2026-08-26T01:00:00.000Z',
  updatedAt: '2026-08-26T01:00:00.000Z',
};

describe('/api/calendar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.createScheduleItem.mockResolvedValue(item);
    mocks.updateScheduleItem.mockResolvedValue(item);
    mocks.deleteScheduleItem.mockResolvedValue(undefined);
    mocks.getCalendarPageData.mockResolvedValue({
      month: '2026-08',
      items: [item],
    });
  });

  it('loads a validated month', async () => {
    const response = await GET(
      new Request('http://localhost/api/calendar?month=2026-08'),
    );
    expect(response.status).toBe(200);
    expect(mocks.getCalendarPageData).toHaveBeenCalledWith('2026-08');
  });

  it('rejects an invalid month', async () => {
    const response = await GET(
      new Request('http://localhost/api/calendar?month=2026-13'),
    );
    expect(response.status).toBe(400);
    expect(mocks.getCalendarPageData).not.toHaveBeenCalled();
  });

  it('rejects unknown schedule owners', async () => {
    const response = await POST(
      jsonRequest('POST', { ...item, owner: 'unknown' }),
    );
    expect(response.status).toBe(400);
    expect(mocks.createScheduleItem).not.toHaveBeenCalled();
  });

  it('rejects reversed date ranges on create and update', async () => {
    const invalid = {
      ...item,
      endsOn: '2026-08-25',
      endTime: undefined,
      memo: undefined,
    };
    expect((await POST(jsonRequest('POST', invalid))).status).toBe(400);
    expect((await PUT(jsonRequest('PUT', invalid))).status).toBe(400);
    expect(mocks.createScheduleItem).not.toHaveBeenCalled();
    expect(mocks.updateScheduleItem).not.toHaveBeenCalled();
  });

  it('creates a validated schedule item', async () => {
    const response = await POST(
      jsonRequest('POST', {
        scheduledOn: '2026-08-26',
        startTime: '10:00',
        endsOn: '2026-08-28',
        owner: 'wang',
        title: '은행 방문',
      }),
    );
    expect(response.status).toBe(200);
    expect(mocks.createScheduleItem).toHaveBeenCalledWith(
      expect.objectContaining({
        title: '은행 방문',
        owner: 'wang',
        endsOn: '2026-08-28',
      }),
    );
    expect(mocks.revalidatePath).toHaveBeenCalledWith('/calendar');
  });

  it('updates and deletes a schedule item', async () => {
    const updateResponse = await PUT(
      jsonRequest('PUT', {
        id: item.id,
        scheduledOn: '2026-08-26',
        owner: 'wang',
        title: '은행 방문 변경',
      }),
    );
    const deleteResponse = await DELETE(jsonRequest('DELETE', { id: item.id }));
    expect(updateResponse.status).toBe(200);
    expect(deleteResponse.status).toBe(200);
  });
});

function jsonRequest(method: string, body: unknown) {
  return new Request('http://localhost/api/calendar', {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}
