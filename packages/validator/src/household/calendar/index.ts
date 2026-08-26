import { z } from 'zod';

import { emptyToUndefined } from '../../common/form-utils';

export const householdCalendarMonthSchema = z
  .string()
  .regex(/^\d{4}-(?:0[1-9]|1[0-2])$/, '조회할 월을 확인해주세요.');

const optionalTimeSchema = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, '시간을 확인해주세요.')
    .optional(),
);

export const createHouseholdScheduleItemSchema = z.object({
  scheduledOn: z.iso.date({ error: '날짜를 확인해주세요.' }),
  startTime: optionalTimeSchema,
  endTime: optionalTimeSchema,
  category: z
    .string()
    .trim()
    .min(1, '카테고리를 입력해주세요.')
    .max(40, '카테고리는 40자 이하로 입력해주세요.'),
  title: z
    .string()
    .trim()
    .min(1, '일정 제목을 입력해주세요.')
    .max(100, '일정 제목은 100자 이하로 입력해주세요.'),
  memo: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(500, '메모는 500자 이하로 입력해주세요.').optional(),
  ),
});

export const updateHouseholdScheduleItemSchema =
  createHouseholdScheduleItemSchema.extend({
    id: z.uuid('수정할 일정을 확인해주세요.'),
  });

export const deleteHouseholdScheduleItemSchema = z.object({
  id: z.uuid('삭제할 일정을 확인해주세요.'),
});

export type CreateHouseholdScheduleItemFormInput = z.input<
  typeof createHouseholdScheduleItemSchema
>;
export type CreateHouseholdScheduleItemInput = z.infer<
  typeof createHouseholdScheduleItemSchema
>;
export type UpdateHouseholdScheduleItemInput = z.infer<
  typeof updateHouseholdScheduleItemSchema
>;
