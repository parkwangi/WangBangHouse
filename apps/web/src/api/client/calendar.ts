import { HouseholdCalendarApi } from '@repo/api/household/calendar';

import { httpClient } from '~/api/client/http';

export const householdCalendarApi = new HouseholdCalendarApi({
  client: httpClient,
});
