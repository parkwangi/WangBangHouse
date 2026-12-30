import 'server-only';

import path from 'node:path';

import type { Budget } from '@repo/api/household/budget';
import { budgetFileSchema } from '@repo/api/household/budget';

import { createSettingsFile } from '../settings/file';

export function createBudgetRepository(filePath: string) {
  return createSettingsFile<Budget>(
    filePath,
    (raw) => budgetFileSchema.parse(raw).budget,
    (input) => budgetFileSchema.parse({ version: 1, budget: input }),
  );
}
export const householdBudget = createBudgetRepository(
  path.join(process.cwd(), 'storage', 'local', 'household-budget.json'),
);
