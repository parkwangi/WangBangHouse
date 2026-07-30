import { z } from 'zod';

import { emptyToUndefined } from '../../common/form-utils';

const optionalAmountSchema = z.preprocess(
  emptyToUndefined,
  z.coerce
    .number({ error: '금액을 숫자로 입력해주세요.' })
    .int('금액은 원 단위로 입력해주세요.')
    .min(0, '금액은 0원 이상이어야 합니다.')
    .optional(),
);

const requiredAmountSchema = z.preprocess(
  emptyToUndefined,
  z.coerce
    .number({ error: '예상 금액을 입력해주세요.' })
    .int('금액은 원 단위로 입력해주세요.')
    .min(0, '금액은 0원 이상이어야 합니다.'),
);

export const createBudgetItemSchema = z.object({
  category: z.string().trim().min(1, '카테고리를 선택해주세요.'),
  title: z.string().trim().min(1, '예산 항목명을 입력해주세요.'),
  estimatedAmount: requiredAmountSchema,
  contractedAmount: optionalAmountSchema,
  paidAmount: optionalAmountSchema.default(0),
  paymentDueDate: z.preprocess(emptyToUndefined, z.string().optional()),
  balanceDueDate: z.preprocess(emptyToUndefined, z.string().optional()),
  memo: z.preprocess(emptyToUndefined, z.string().optional()),
});

export type CreateBudgetItemFormInput = z.input<typeof createBudgetItemSchema>;
export type CreateBudgetItemInput = z.infer<typeof createBudgetItemSchema>;
