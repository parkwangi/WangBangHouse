import { z } from 'zod';

import {
  ledgerEntryTypeSchema,
  ledgerMonthSchema,
  ledgerOptionNameSchema,
} from '@repo/validator/household/ledger';

export const ledgerEntrySchema = z.object({
  id: z.uuid(),
  type: ledgerEntryTypeSchema,
  occurredOn: z.iso.date(),
  category: z.string(),
  paymentMethod: ledgerOptionNameSchema.optional(),
  title: z.string(),
  amount: z.number().int().positive(),
  memo: z.string().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const ledgerSummarySchema = z.object({
  incomeAmount: z.number(),
  expenseAmount: z.number(),
  balanceAmount: z.number(),
});

const optionList = z
  .array(ledgerOptionNameSchema)
  .refine((names) => new Set(names).size === names.length);
export const ledgerOptionsSchema = z.object({
  income: optionList,
  expense: optionList,
  payment: optionList,
});

export const householdLedgerPageDataSchema = z.object({
  month: ledgerMonthSchema,
  entries: z.array(ledgerEntrySchema),
  summary: ledgerSummarySchema,
  categoryOptions: ledgerOptionsSchema,
});

export const ledgerSessionSchema = z.object({ token: z.string().min(1) });
