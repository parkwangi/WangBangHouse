import { WeddingSettingsApi } from '@repo/api/wedding/settings';

import { httpClient } from '~/api/client/http';

export const weddingSettingsApi = new WeddingSettingsApi({
  client: httpClient,
});
