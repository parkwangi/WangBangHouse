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

export const scheduleOwnerSchema = z.enum(['shared', 'wang', 'yena']);
export const scheduleDateSchema = z.iso.date({
  error: '시작일을 확인해주세요.',
});

const scheduleFields = z.object({
  scheduledOn: scheduleDateSchema,
  endsOn: z.iso.date({ error: '종료일을 확인해주세요.' }).optional(),
  startTime: optionalTimeSchema,
  endTime: optionalTimeSchema,
  owner: scheduleOwnerSchema,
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

export function isOrderedSchedule({
  scheduledOn,
  endsOn,
}: {
  scheduledOn: string;
  endsOn?: string;
}) {
  return !endsOn || scheduledOn <= endsOn;
}

const dateError = {
  path: ['endsOn'],
  message: '종료일은 시작일보다 빠를 수 없어요.',
};
export const createHouseholdScheduleItemSchema = scheduleFields.refine(
  isOrderedSchedule,
  dateError,
);
export const updateHouseholdScheduleItemSchema = scheduleFields
  .extend({
    id: z.uuid('수정할 일정을 확인해주세요.'),
  })
  .refine(isOrderedSchedule, dateError);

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
