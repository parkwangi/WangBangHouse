import type { KyInstance } from 'ky';
import ky from 'ky';
import { z } from 'zod';

import type { ApiActionResult } from '@repo/api/common/action-result';
import type {
  CreateWeddingScheduleItemInput,
  UpdateWeddingScheduleItemInput,
} from '@repo/api/wedding/plan/schema';
import type { WeddingScheduleItem } from '@repo/api/wedding/plan/types';
import {
  createWeddingScheduleItemSchema,
  getKoreanHolidayResponse,
  updateWeddingScheduleItemSchema,
  weddingScheduleItemSchema,
} from '@repo/api/wedding/plan/schema';

const weddingPlanResponseSchema = z.object({
  tasks: z.array(weddingScheduleItemSchema),
});

export class WeddingPlanApi {
  private client: KyInstance;

  constructor(options?: { client?: KyInstance }) {
    this.client = options?.client ?? ky;
  }

  async getPlanData() {
    const result = await this.client.get('/api/wedding/plan').json();

    return weddingPlanResponseSchema.parse(result);
  }

  async createScheduleItem(input: CreateWeddingScheduleItemInput) {
    const payload = createWeddingScheduleItemSchema.parse(input);

    return this.client
      .post('/api/wedding/plan', { json: payload })
      .json<ApiActionResult<WeddingScheduleItem>>();
  }

  async updateScheduleItem(input: UpdateWeddingScheduleItemInput) {
    const payload = updateWeddingScheduleItemSchema.parse(input);

    return this.client
      .put('/api/wedding/plan', { json: payload })
      .json<ApiActionResult<WeddingScheduleItem>>();
  }

  async deleteScheduleItem(scheduleItemId: string) {
    return this.client
      .delete('/api/wedding/plan', {
        json: {
          scheduleItemId,
        },
      })
      .json<ApiActionResult>();
  }

  async getKoreanHolidays(year: number) {
    const result = await this.client
      .get(
        'http://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/getRestDeInfo',
        {
          searchParams: {
            solYear: String(year),
            numOfRows: '100',
            ServiceKey: process.env.KASI_SPECIAL_DAY_SERVICE_KEY,
          },
        },
      )
      .json();

    return getKoreanHolidayResponse.parse(result);
  }
}
