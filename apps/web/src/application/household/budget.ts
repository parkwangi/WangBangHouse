import 'server-only';

import { householdBudget } from '@repo/repositories/household/budget';

export const { read: getBudget, save: saveBudget } = householdBudget;
