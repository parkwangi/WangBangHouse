import { z } from 'zod';

export const weddingSettingsSchema = z.object({
  weddingDate: z.iso.date().nullable(),
  venue: z.string().trim().min(1).max(100).nullable(),
  targetBudget: z
    .number()
    .int()
    .positive()
    .max(Number.MAX_SAFE_INTEGER)
    .nullable(),
});

export const emptyWeddingSettings = {
  weddingDate: null,
  venue: null,
  targetBudget: null,
};

export const weddingSettingsActionSchema = z.object({
  ok: z.literal(true),
  data: weddingSettingsSchema,
});
