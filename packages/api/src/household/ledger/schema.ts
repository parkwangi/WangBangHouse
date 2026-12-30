import { z } from 'zod';

import {
  ledgerEntryTypeSchema,
  ledgerMonthSchema,
} from '@repo/validator/household/ledger';

export const ledgerEntrySchema = z.object({
  id: z.uuid(),
  type: ledgerEntryTypeSchema,
  occurredOn: z.iso.date(),
  category: z.string(),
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

export const householdLedgerPageDataSchema = z.object({
  month: ledgerMonthSchema,
  entries: z.array(ledgerEntrySchema),
  summary: ledgerSummarySchema,
  categoryOptions: z.object({
    income: z.array(z.string()),
    expense: z.array(z.string()),
  }),
});

export const ledgerSessionSchema = z.object({ token: z.string().min(1) });
