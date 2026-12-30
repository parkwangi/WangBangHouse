import type { KyInstance } from 'ky';
import { z } from 'zod';

import type { BudgetInput } from '@repo/validator/household/budget';
import { budgetSchema } from '@repo/validator/household/budget';

export const budgetFileSchema = z.object({
  version: z.literal(1),
  budget: budgetSchema,
});
export type Budget = z.infer<typeof budgetFileSchema>['budget'];

export class HouseholdBudgetApi {
  private readonly client: KyInstance;
  constructor(client: KyInstance) {
    this.client = client;
  }
  async save(input: BudgetInput) {
    const result = await this.client
      .put('/api/budget', { json: budgetSchema.parse(input) })
      .json();
    return budgetSchema.parse(result);
  }
}
