import 'server-only';

import path from 'node:path';

import type { HouseholdSettings } from '@repo/api/household/settings';
import { settingsFileSchema } from '@repo/api/household/settings';

import { createSettingsFile } from './file';

export const settingsRepository = createSettingsFile<HouseholdSettings>(
  path.join(process.cwd(), 'storage', 'local', 'household-settings.json'),
  (raw) => settingsFileSchema.parse(raw).settings,
  (input) => settingsFileSchema.parse({ version: 1, settings: input }),
);
