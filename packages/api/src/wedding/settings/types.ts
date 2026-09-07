import type { z } from 'zod';

import type { weddingSettingsSchema } from './schema';

export type WeddingSettings = z.infer<typeof weddingSettingsSchema>;
