import 'server-only';

import type { UpdateWeddingSettingsInput } from '@repo/validator/wedding/settings';
import {
  getWeddingSettings,
  updateWeddingSettings,
} from '@repo/repositories/wedding/settings';

export function getWeddingSettingsPageData() {
  return getWeddingSettings();
}

export function saveWeddingSettings(input: UpdateWeddingSettingsInput) {
  return updateWeddingSettings(input);
}
