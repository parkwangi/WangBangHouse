import { z } from 'zod';

const emptyStringToNull = z.literal('').transform(() => null);

export const updateWeddingSettingsSchema = z.object({
  weddingDate: z.union([
    z.iso.date({ error: '결혼일을 확인해주세요.' }),
    emptyStringToNull,
    z.null(),
  ]),
  venue: z
    .string()
    .trim()
    .max(100, '예식장은 100자 이하로 입력해주세요.')
    .transform((value) => value || null)
    .nullable(),
  targetBudget: z.union([
    emptyStringToNull,
    z.null(),
    z
      .union([
        z.number(),
        z.string().regex(/^\d+$/, '목표 예산은 원 단위 정수로 입력해주세요.'),
      ])
      .pipe(
        z.coerce
          .number<string | number>()
          .int('목표 예산은 원 단위 정수로 입력해주세요.')
          .positive('목표 예산은 1원 이상 입력해주세요.')
          .max(Number.MAX_SAFE_INTEGER, '목표 예산이 너무 큽니다.'),
      ),
  ]),
});

export type UpdateWeddingSettingsFormInput = z.input<
  typeof updateWeddingSettingsSchema
>;
export type UpdateWeddingSettingsInput = z.output<
  typeof updateWeddingSettingsSchema
>;
