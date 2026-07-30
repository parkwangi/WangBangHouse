import { z } from 'zod';

import { emptyToUndefined } from '../../common/form-utils';

export const createWeddingScheduleItemSchema = z.object({
  title: z.string().trim().min(1, '일정명을 입력해주세요.'),
  category: z.string().trim().min(1, '카테고리를 선택해주세요.'),
  scheduledDate: z.string().min(1, '날짜를 입력해주세요.'),
  memo: z.preprocess(emptyToUndefined, z.string().optional()),
});

export type CreateWeddingScheduleItemFormInput = z.input<
  typeof createWeddingScheduleItemSchema
>;
export type CreateWeddingScheduleItemInput = z.infer<
  typeof createWeddingScheduleItemSchema
>;

export const updateWeddingScheduleItemSchema =
  createWeddingScheduleItemSchema.extend({
    scheduleItemId: z.string().min(1, '수정할 일정 ID를 확인하지 못했습니다.'),
    scheduledDate: z.string().min(1, '날짜를 입력해주세요.'),
  });

export type UpdateWeddingScheduleItemFormInput = z.input<
  typeof updateWeddingScheduleItemSchema
>;
export type UpdateWeddingScheduleItemInput = z.infer<
  typeof updateWeddingScheduleItemSchema
>;
