import { z } from 'zod';

import { weddingSettingsSchema } from '../settings/schema';

export const dashboardScheduleItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.string(),
  scheduledDate: z.string().nullable(),
  dday: z.number().nullable(),
});

export const dashboardBalanceSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.string(),
  vendorName: z.string().nullable(),
  dueOn: z.string(),
  remainingAmount: z.number(),
});

export const weddingDashboardDataSchema = z.object({
  settings: weddingSettingsSchema,
  weddingDday: z.number().int().nullable(),
  budgetProgressPercent: z.number().nullable(),
  budgetAvailableAmount: z.number().nullable(),
  totalContractedAmount: z.number(),
  totalPaidAmount: z.number(),
  remainingAmount: z.number(),
  upcomingScheduleItems: z.array(dashboardScheduleItemSchema),
  upcomingBalances: z.array(dashboardBalanceSchema),
});
