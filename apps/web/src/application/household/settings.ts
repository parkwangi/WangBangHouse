import 'server-only';

import { defaultSettings } from '@repo/api/household/settings';
import { settingsRepository } from '@repo/repositories/household/settings';

export async function getSettings() {
  return (await settingsRepository.read()) ?? defaultSettings;
}
export const updateSettings = settingsRepository.save;
