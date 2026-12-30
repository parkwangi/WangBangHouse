import type { z } from 'zod';

import type {
  householdCalendarPageDataSchema,
  householdScheduleItemSchema,
} from './schema';

export type HouseholdScheduleItem = z.infer<typeof householdScheduleItemSchema>;
export type HouseholdCalendarPageData = z.infer<
  typeof householdCalendarPageDataSchema
>;
