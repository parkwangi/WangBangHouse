import type { PrivateOwner } from '@repo/api/household/ledger/types';
import { HouseholdLedgerApi } from '@repo/api/household/ledger';

import { httpClient } from '~/api/client/http';

export const householdLedgerApi = new HouseholdLedgerApi({
  client: httpClient,
});

export function personalLedgerApi(owner: PrivateOwner, token?: string) {
  return new HouseholdLedgerApi({
    owner,
    client: token
      ? httpClient.extend({
          headers: { Authorization: `Bearer ${token}` },
          retry: 0,
        })
      : httpClient,
  });
}
