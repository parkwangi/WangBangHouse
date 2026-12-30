import { HouseholdBudgetApi } from '@repo/api/household/budget';

import { httpClient } from '~/api/client/http';

export const householdBudgetApi = new HouseholdBudgetApi(httpClient);
