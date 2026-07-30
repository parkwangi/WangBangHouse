import type { KyInstance } from 'ky';
import ky from 'ky';
import { z } from 'zod';

import type { CreateVendorInput } from '@repo/validator/wedding/vendors';
import { createVendorSchema } from '@repo/validator/wedding/vendors';

import type { ApiActionResult } from '../../common/action-result';
import { vendorSchema } from './schema';

const vendorsResponseSchema = z.object({
  vendors: z.array(vendorSchema),
});

export class WeddingVendorsApi {
  private client: KyInstance;

  constructor(options?: { client?: KyInstance }) {
    this.client = options?.client ?? ky;
  }

  async getVendors() {
    const result = await this.client.get('vendors').json();

    return vendorsResponseSchema.parse(result);
  }

  async createVendor(input: CreateVendorInput) {
    const payload = createVendorSchema.parse(input);

    return this.client
      .post('vendors', { json: payload })
      .json<ApiActionResult>();
  }
}
