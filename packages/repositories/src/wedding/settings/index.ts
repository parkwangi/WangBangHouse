import 'server-only';

import type { WeddingSettings } from '@repo/api/wedding/settings/types';
import { weddingSettingsSchema } from '@repo/api/wedding/settings/schema';

import { weddingFileRepository } from '../file-repository';

export async function getWeddingSettings() {
  return (await weddingFileRepository.read()).settings;
}

export function updateWeddingSettings(input: WeddingSettings) {
  const settings = weddingSettingsSchema.parse(input);
  return weddingFileRepository.mutate((file) => {
    file.settings = settings;
    return settings;
  });
}
