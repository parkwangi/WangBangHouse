import type { KyInstance } from 'ky';
import ky from 'ky';
import { z } from 'zod';

import type {
  CreateWeddingScheduleItemInput,
  UpdateWeddingScheduleItemInput,
} from '@repo/validator/wedding/plan';
import {
  createWeddingScheduleItemSchema,
  updateWeddingScheduleItemSchema,
} from '@repo/validator/wedding/plan';

import type { ApiActionResult } from '../../common/action-result';
import type { WeddingScheduleItem } from './types';
import { weddingScheduleItemSchema } from './schema';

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
}
