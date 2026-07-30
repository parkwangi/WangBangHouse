import { z } from 'zod';

export const budgetItemSchema = z.object({
  id: z.string(),
  vendorId: z.string().nullable(),
  category: z.string(),
  title: z.string(),
  estimatedAmount: z.number(),
  contractedAmount: z.number().nullable(),
  paidAmount: z.number(),
  paymentDueDate: z.string().nullable(),
  balanceDueDate: z.string().nullable(),
  memo: z.string().nullable(),
  contractDocumentId: z.string().nullable(),
  contractFileName: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const budgetSummarySchema = z.object({
  totalEstimatedAmount: z.number(),
  totalContractedAmount: z.number(),
  totalPaidAmount: z.number(),
  remainingAmount: z.number(),
});

export const weddingBudgetResponseSchema = z.object({
  items: z.array(budgetItemSchema),
  summary: budgetSummarySchema,
});
