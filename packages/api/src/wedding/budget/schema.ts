import { z } from "zod";

import { emptyToUndefined } from "@repo/api/wedding/shared/schemas/form-utils";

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

const optionalAmountSchema = z.preprocess(
  emptyToUndefined,
  z.coerce
    .number({ error: "금액을 숫자로 입력해주세요." })
    .int("금액은 원 단위로 입력해주세요.")
    .min(0, "금액은 0원 이상이어야 합니다.")
    .optional(),
);

const requiredAmountSchema = z.preprocess(
  emptyToUndefined,
  z.coerce
    .number({ error: "예상 금액을 입력해주세요." })
    .int("금액은 원 단위로 입력해주세요.")
    .min(0, "금액은 0원 이상이어야 합니다."),
);

export const createBudgetItemSchema = z.object({
  category: z.string().trim().min(1, "카테고리를 선택해주세요."),
  title: z.string().trim().min(1, "예산 항목명을 입력해주세요."),
  estimatedAmount: requiredAmountSchema,
  contractedAmount: optionalAmountSchema,
  paidAmount: optionalAmountSchema.default(0),
  paymentDueDate: z.preprocess(emptyToUndefined, z.string().optional()),
  balanceDueDate: z.preprocess(emptyToUndefined, z.string().optional()),
  memo: z.preprocess(emptyToUndefined, z.string().optional()),
});

export type CreateBudgetItemFormInput = z.input<typeof createBudgetItemSchema>;
export type CreateBudgetItemInput = z.infer<typeof createBudgetItemSchema>;
