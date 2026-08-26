import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';

import {
  createHouseholdScheduleItemSchema,
  deleteHouseholdScheduleItemSchema,
  householdCalendarMonthSchema,
  updateHouseholdScheduleItemSchema,
} from '@repo/validator/household/calendar';

import {
  createScheduleItem,
  deleteScheduleItem,
  getCalendarPageData,
  updateScheduleItem,
} from '~/application/household/calendar';

export async function GET(request: Request) {
  const parsed = householdCalendarMonthSchema.safeParse(
    new URL(request.url).searchParams.get('month'),
  );
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    return NextResponse.json(await getCalendarPageData(parsed.data));
  } catch (error) {
    return serverError(error, '일정을 불러오지 못했습니다.');
  }
}

export async function POST(request: Request) {
  const parsed = createHouseholdScheduleItemSchema.safeParse(
    await request.json(),
  );
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    const item = await createScheduleItem(parsed.data);
    revalidateCalendar();
    return NextResponse.json({ ok: true, data: item });
  } catch (error) {
    return serverError(error, '일정을 추가하지 못했습니다.');
  }
}

export async function PUT(request: Request) {
  const parsed = updateHouseholdScheduleItemSchema.safeParse(
    await request.json(),
  );
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    const item = await updateScheduleItem(parsed.data);
    revalidateCalendar();
    return NextResponse.json({ ok: true, data: item });
  } catch (error) {
    return serverError(error, '일정을 수정하지 못했습니다.');
  }
}

export async function DELETE(request: Request) {
  const parsed = deleteHouseholdScheduleItemSchema.safeParse(
    await request.json(),
  );
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    await deleteScheduleItem(parsed.data.id);
    revalidateCalendar();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError(error, '일정을 삭제하지 못했습니다.');
  }
}

function invalidInput(error: z.ZodError) {
  return NextResponse.json(
    {
      ok: false,
      message: '입력값을 확인해주세요.',
      errors: z.flattenError(error).fieldErrors,
    },
    { status: 400 },
  );
}

function serverError(error: unknown, fallbackMessage: string) {
  return NextResponse.json(
    {
      ok: false,
      message: error instanceof Error ? error.message : fallbackMessage,
    },
    { status: 500 },
  );
}

function revalidateCalendar() {
  revalidatePath('/calendar');
}
