import { HouseholdLedgerApi } from '@repo/api/household/ledger';

import { httpClient } from '~/api/client/http';

export const householdLedgerApi = new HouseholdLedgerApi({
  client: httpClient,
});
