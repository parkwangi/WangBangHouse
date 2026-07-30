import { z } from 'zod';

import { emptyToUndefined } from '@repo/api/wedding/shared/schemas/form-utils';

export const weddingScheduleItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.string(),
  scheduledDate: z.string().nullable(),
  memo: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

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

export const koreaHolidayItems = z.object({
  item: z.array(
    z.object({
      dateKind: z.string(),
      dateName: z.string(),
      isHoliday: z.string(),
      locdate: z.number(),
      seq: z.number(),
    }),
  ),
});

export const getKoreanHolidayResponse = z.object({
  response: z.object({
    body: z.object({
      items: koreaHolidayItems,
      numOfRows: z.number(),
      pageNo: z.number(),
      totalCount: z.number(),
    }),
    header: z.object({
      resultCode: z.string(),
      resultMsg: z.string(),
    }),
  }),
});

export type KoreanHoliday = z.infer<typeof getKoreanHolidayResponse>;
