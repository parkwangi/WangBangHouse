import 'server-only';

import type { CreateVendorInput } from '@repo/validator/wedding/vendors';
import { createVendor, getVendors } from '@repo/repositories/wedding/vendors';

export async function getWeddingVendorsPageData() {
  const vendors = await getVendors();

  return { vendors };
}

export function createWeddingVendor(input: CreateVendorInput) {
  return createVendor(input);
}
