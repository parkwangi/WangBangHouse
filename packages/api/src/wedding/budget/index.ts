import type { KyInstance } from 'ky';
import ky from 'ky';

import type { ApiActionResult } from '@repo/api/common/action-result';
import type { CreateBudgetItemInput } from '@repo/api/wedding/budget/schema';
import type { BudgetItem } from '@repo/api/wedding/budget/types';
import {
  createBudgetItemSchema,
  weddingBudgetResponseSchema,
} from '@repo/api/wedding/budget/schema';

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
