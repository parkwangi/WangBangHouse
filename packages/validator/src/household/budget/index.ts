import { z } from 'zod';

const amount = z.number().int().min(0).max(99_999_999_999);
const personal = z.object({
  allowance: amount,
  lunch: amount,
  days: z.number().int().min(0).max(31),
  transit: amount,
});

export const budgetSchema = z.object({
  income: amount,
  self: personal,
  partner: personal,
  items: z
    .array(
      z.object({
        id: z.uuid(),
        name: z
          .string()
          .trim()
          .min(1, '공동지출 항목 이름을 입력해주세요.')
          .max(40),
        amount,
        partnerAmount: amount.nullable(),
      }),
    )
    .max(100)
    .refine(
      (items) => new Set(items.map((item) => item.id)).size === items.length,
      '중복된 항목입니다.',
    ),
  fixedSide: z.enum(['savings', 'investment']),
  fixedAmount: amount,
});

export type BudgetInput = z.infer<typeof budgetSchema>;
