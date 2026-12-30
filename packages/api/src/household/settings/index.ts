import type { KyInstance } from 'ky';
import { z } from 'zod';

import { householdSettingsSchema } from '@repo/validator/household/settings';

export type HouseholdSettings = z.infer<typeof householdSettingsSchema>;
export const settingsFileSchema = z.object({
  version: z.literal(1),
  settings: householdSettingsSchema,
});
export const defaultSettings: HouseholdSettings = {
  wang: { name: '완기', color: '#3778dc' },
  yena: { name: '예나', color: '#f1b927' },
};

export async function saveSettings(
  client: KyInstance,
  input: HouseholdSettings,
) {
  const result = await client
    .put('/api/settings', { json: householdSettingsSchema.parse(input) })
    .json();
  return householdSettingsSchema.parse(result);
}
