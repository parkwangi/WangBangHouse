import type { KyInstance } from 'ky';
import ky from 'ky';

import type {
  CreateBudgetItemInput,
  UpdateBudgetItemInput,
} from '@repo/validator/wedding/budget';
import {
  completeBudgetItemPaymentSchema,
  createBudgetItemSchema,
  updateBudgetItemSchema,
} from '@repo/validator/wedding/budget';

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

  async updateBudgetItem(input: UpdateBudgetItemInput) {
    return this.client
      .put('/api/wedding/budget', {
        json: updateBudgetItemSchema.parse(input),
      })
      .json<ApiActionResult<BudgetItem>>();
  }

  async completePayment(budgetItemId: string) {
    return this.client
      .patch('/api/wedding/budget', {
        json: completeBudgetItemPaymentSchema.parse({ budgetItemId }),
      })
      .json<ApiActionResult<BudgetItem>>();
  }

  async deleteBudgetItem(budgetItemId: string) {
    return this.client
      .delete('/api/wedding/budget', { json: { budgetItemId } })
      .json<ApiActionResult>();
  }
}
