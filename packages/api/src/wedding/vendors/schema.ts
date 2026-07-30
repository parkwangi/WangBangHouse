import { z } from 'zod';

export const vendorSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  phone: z.string().nullable(),
  address: z.string().nullable(),
  memo: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
