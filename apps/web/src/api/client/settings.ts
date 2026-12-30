import type { HouseholdSettings } from '@repo/api/household/settings';
import { saveSettings } from '@repo/api/household/settings';

import { httpClient } from './http';

export function saveHousehold(input: HouseholdSettings) {
  return saveSettings(httpClient, input);
}
