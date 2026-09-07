import { z } from 'zod';

import { weddingBudgetCategories } from '@repo/validator/wedding/budget';

export const weddingBudgetCategorySchema = z.enum(weddingBudgetCategories);

export const budgetItemSchema = z.object({
  id: z.string(),
  vendorName: z.string().nullable(),
  category: weddingBudgetCategorySchema,
  title: z.string(),
  contractedAmount: z.number(),
  contractedOn: z.string().nullable(),
  paidAmount: z.number(),
  remainingAmount: z.number(),
  remainingDueOn: z.string().nullable(),
  memo: z.string().nullable(),
  contractId: z.string().nullable(),
  contractFileName: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const budgetSummarySchema = z.object({
  totalContractedAmount: z.number(),
  totalPaidAmount: z.number(),
  remainingAmount: z.number(),
});

export const weddingBudgetResponseSchema = z.object({
  items: z.array(budgetItemSchema),
  summary: budgetSummarySchema,
});
