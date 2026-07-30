import type { KyInstance } from 'ky';
import ky from 'ky';

import type { CreateBudgetItemInput } from '@repo/validator/wedding/budget';
import { createBudgetItemSchema } from '@repo/validator/wedding/budget';

import type { ApiActionResult } from '../../common/action-result';
import type { BudgetItem } from './types';
import { weddingBudgetResponseSchema } from './schema';

export class WeddingBudgetApi {
  private client: KyInstance;

  constructor(options?: { client?: KyInstance }) {
    this.client = options?.client ?? ky;
  }

  async getBudgetPageData() {
    const result = await this.client.get('/api/wedding/budget').json();

    return weddingBudgetResponseSchema.parse(result);
  }

  async createBudgetItem(input: CreateBudgetItemInput, contractFile?: File) {
    const payload = createBudgetItemSchema.parse(input);

    if (contractFile) {
      const formData = new FormData();

      for (const [key, value] of Object.entries(payload)) {
        if (value !== undefined) formData.set(key, String(value));
      }
      formData.set('contractFile', contractFile);

      return this.client
        .post('/api/wedding/budget', { body: formData })
        .json<ApiActionResult<BudgetItem>>();
    }

    return this.client
      .post('/api/wedding/budget', { json: payload })
      .json<ApiActionResult<BudgetItem>>();
  }
}
