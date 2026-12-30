import { z } from 'zod';

import { emptyToUndefined } from '../../common/form-utils';

export const ledgerEntryTypeSchema = z.enum(['income', 'expense'], {
  error: '수입 또는 지출을 선택해주세요.',
});

export const ledgerMonthSchema = z
  .string()
  .regex(/^\d{4}-(?:0[1-9]|1[0-2])$/, '조회할 월을 확인해주세요.');

const amountSchema = z.preprocess(
  emptyToUndefined,
  z.coerce
    .number({ error: '금액을 입력해주세요.' })
    .int('금액은 원 단위로 입력해주세요.')
    .positive('금액은 0원보다 커야 합니다.')
    .max(Number.MAX_SAFE_INTEGER, '금액이 너무 큽니다.'),
);

export const ledgerOptionNameSchema = z
  .string()
  .trim()
  .min(1, '이름을 입력해주세요.')
  .max(40, '이름은 40자 이하로 입력해주세요.');
const group = z.enum(['expense', 'income', 'payment']);
export const ledgerOptionChangeSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('add'), group, name: ledgerOptionNameSchema }),
  z.object({
    action: z.literal('rename'),
    group,
    name: ledgerOptionNameSchema,
    newName: ledgerOptionNameSchema,
  }),
  z.object({
    action: z.literal('remove'),
    group,
    name: ledgerOptionNameSchema,
  }),
]);
export type LedgerOptionChange = z.infer<typeof ledgerOptionChangeSchema>;

export const createLedgerEntrySchema = z.object({
  type: ledgerEntryTypeSchema,
  occurredOn: z.iso.date({ error: '날짜를 확인해주세요.' }),
  category: z
    .string()
    .trim()
    .min(1, '카테고리를 입력해주세요.')
    .max(40, '카테고리는 40자 이하로 입력해주세요.'),
  paymentMethod: z.preprocess(
    emptyToUndefined,
    ledgerOptionNameSchema.optional(),
  ),
  title: z
    .string()
    .trim()
    .min(1, '내용을 입력해주세요.')
    .max(100, '내용은 100자 이하로 입력해주세요.'),
  amount: amountSchema,
  memo: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(500, '메모는 500자 이하로 입력해주세요.').optional(),
  ),
});

export const updateLedgerEntrySchema = createLedgerEntrySchema.extend({
  id: z.uuid('수정할 가계부 내역을 확인해주세요.'),
});

export const deleteLedgerEntrySchema = z.object({
  id: z.uuid('삭제할 가계부 내역을 확인해주세요.'),
});

export type CreateLedgerEntryFormInput = z.input<
  typeof createLedgerEntrySchema
>;
export type CreateLedgerEntryInput = z.infer<typeof createLedgerEntrySchema>;
export type UpdateLedgerEntryInput = z.infer<typeof updateLedgerEntrySchema>;

export const privateOwnerSchema = z.enum(['wang', 'yena']);
export type PrivateOwner = z.infer<typeof privateOwnerSchema>;
export const ledgerAccessSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.enum(['setup', 'unlock']),
    password: z
      .string()
      .min(8)
      .max(128)
      .refine((value) => value.trim().length >= 8),
  }),
  z.object({ action: z.enum(['lock', 'touch']) }),
]);
export type LedgerAccess = z.infer<typeof ledgerAccessSchema>;
