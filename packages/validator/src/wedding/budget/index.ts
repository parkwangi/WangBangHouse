import { z } from 'zod';

import { emptyToUndefined } from '../../common/form-utils';

export const weddingBudgetCategories = [
  '예식장',
  '스튜디오',
  '드레스',
  '메이크업',
  '예물·예단',
  '신혼여행',
  '혼수',
  '기타',
] as const;

const optionalTextSchema = z.preprocess(
  emptyToUndefined,
  z.string().trim().optional(),
);

const optionalDateSchema = z.preprocess(
  emptyToUndefined,
  z.iso.date('날짜를 확인해주세요.').optional(),
);

const requiredAmountSchema = (message: string) =>
  z.preprocess(
    emptyToUndefined,
    z.coerce
      .number({ error: message })
      .int('금액은 원 단위로 입력해주세요.')
      .min(0, '금액은 0원 이상이어야 합니다.'),
  );

const budgetItemFields = {
  vendorName: optionalTextSchema,
  category: z.enum(weddingBudgetCategories, {
    error: '카테고리를 선택해주세요.',
  }),
  title: z.string().trim().min(1, '비용 항목명을 입력해주세요.'),
  contractedAmount: requiredAmountSchema('계약 금액을 입력해주세요.'),
  paidAmount: requiredAmountSchema('계약금을 입력해주세요.'),
  contractedOn: optionalDateSchema,
  remainingDueOn: optionalDateSchema,
  memo: optionalTextSchema,
};

function validatePaidAmount(
  value: { contractedAmount: number; paidAmount: number },
  context: z.RefinementCtx,
) {
  if (value.paidAmount > value.contractedAmount) {
    context.addIssue({
      code: 'custom',
      path: ['paidAmount'],
      message: '지급한 금액은 계약 금액을 초과할 수 없습니다.',
    });
  }
}

export const createBudgetItemSchema = z
  .object(budgetItemFields)
  .superRefine(validatePaidAmount);
export type CreateBudgetItemFormInput = z.input<typeof createBudgetItemSchema>;
export type CreateBudgetItemInput = z.output<typeof createBudgetItemSchema>;

export const updateBudgetItemSchema = z
  .object({
    budgetItemId: z.string().min(1, '수정할 비용 항목을 확인하지 못했습니다.'),
    ...budgetItemFields,
  })
  .superRefine(validatePaidAmount);
export type UpdateBudgetItemFormInput = z.input<typeof updateBudgetItemSchema>;
export type UpdateBudgetItemInput = z.output<typeof updateBudgetItemSchema>;

export const deleteBudgetItemSchema = z.object({
  budgetItemId: z.string().min(1, '삭제할 비용 항목을 확인하지 못했습니다.'),
});

export const completeBudgetItemPaymentSchema = z.object({
  budgetItemId: z.string().min(1, '지급 완료할 비용 항목을 확인하지 못했습니다.'),
});
