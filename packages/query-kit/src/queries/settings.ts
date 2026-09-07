import type { WeddingSettingsApi } from '@repo/api/wedding/settings';

export function createWeddingSettingsQueryOptions(api: WeddingSettingsApi) {
  const queries = {
    all: () => ['wedding', 'settings'] as const,
    data: () => ({
      queryKey: [...queries.all(), 'data'] as const,
      queryFn: (): ReturnType<WeddingSettingsApi['getSettings']> =>
        api.getSettings(),
    }),
  };
  return queries;
}
