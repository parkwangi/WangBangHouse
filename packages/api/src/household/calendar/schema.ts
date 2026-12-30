import { z } from 'zod';

import {
  householdCalendarMonthSchema,
  isOrderedSchedule,
  scheduleOwnerSchema,
} from '@repo/validator/household/calendar';

export const householdScheduleItemSchema = z
  .object({
    id: z.uuid(),
    scheduledOn: z.iso.date(),
    endsOn: z.iso.date().optional(),
    startTime: z.string().nullable(),
    endTime: z.string().nullable(),
    owner: scheduleOwnerSchema.default('shared'),
    title: z.string(),
    memo: z.string().nullable(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .refine(isOrderedSchedule);

export const householdCalendarPageDataSchema = z.object({
  month: householdCalendarMonthSchema,
  items: z.array(householdScheduleItemSchema),
});
