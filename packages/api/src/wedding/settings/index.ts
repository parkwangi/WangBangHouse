import type { KyInstance } from 'ky';
import ky from 'ky';

import type { UpdateWeddingSettingsInput } from '@repo/validator/wedding/settings';
import { updateWeddingSettingsSchema } from '@repo/validator/wedding/settings';

import { weddingSettingsActionSchema, weddingSettingsSchema } from './schema';

export class WeddingSettingsApi {
  private client: KyInstance;

  constructor(options?: { client?: KyInstance }) {
    this.client = options?.client ?? ky;
  }

  async getSettings() {
    const response = await this.client.get('/api/wedding/settings').json();
    return weddingSettingsSchema.parse(response);
  }

  async updateSettings(input: UpdateWeddingSettingsInput) {
    const response = await this.client
      .put('/api/wedding/settings', {
        json: updateWeddingSettingsSchema.parse(input),
      })
      .json();
    return weddingSettingsActionSchema.parse(response);
  }
}
