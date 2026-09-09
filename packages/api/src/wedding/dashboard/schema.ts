import { z } from 'zod';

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
  weddingDate: z.iso.date(),
  weddingDday: z.number().int().nullable(),
  totalContractedAmount: z.number(),
  totalPaidAmount: z.number(),
  remainingAmount: z.number(),
  upcomingScheduleItems: z.array(dashboardScheduleItemSchema),
  upcomingBalances: z.array(dashboardBalanceSchema),
});
