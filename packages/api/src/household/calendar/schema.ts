import { z } from 'zod';

import { householdCalendarMonthSchema } from '@repo/validator/household/calendar';

export const householdScheduleItemSchema = z.object({
  id: z.uuid(),
  scheduledOn: z.iso.date(),
  startTime: z.string().nullable(),
  endTime: z.string().nullable(),
  category: z.string(),
  title: z.string(),
  memo: z.string().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const householdCalendarPageDataSchema = z.object({
  month: householdCalendarMonthSchema,
  items: z.array(householdScheduleItemSchema),
  categoryOptions: z.array(z.string()),
});
