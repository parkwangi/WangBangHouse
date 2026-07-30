import { z } from 'zod';

export const weddingScheduleItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.string(),
  scheduledDate: z.string().nullable(),
  memo: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
