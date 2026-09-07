import { createWeddingSettingsQueryOptions } from '@repo/query-kit/queries/settings';

import { weddingSettingsApi } from '~/api/client/settings';

export const weddingSettingsQueryOptions =
  createWeddingSettingsQueryOptions(weddingSettingsApi);
