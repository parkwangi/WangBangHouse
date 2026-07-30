import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';

import {
  createWeddingScheduleItemSchema,
  updateWeddingScheduleItemSchema,
} from '@repo/validator/wedding/plan';

import {
  createWeddingPlanItem,
  deleteWeddingPlanItem,
  getWeddingPlanData,
  updateWeddingPlanItem,
} from '~/application/wedding/plan';

export async function GET() {
  try {
    return NextResponse.json(await getWeddingPlanData());
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : 'Wedding Plan 데이터를 불러오지 못했습니다.',
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const parsed = createWeddingScheduleItemSchema.safeParse(
    await request.json(),
  );

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: '입력값을 확인해주세요.',
        errors: z.flattenError(parsed.error).fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const scheduleItem = await createWeddingPlanItem(parsed.data);

    revalidatePath('/wedding/plan');

    return NextResponse.json({ ok: true, data: scheduleItem });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message:
          error instanceof Error
            ? error.message
            : '일정을 추가하지 못했습니다.',
      },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const body = (await request.json()) as { scheduleItemId?: unknown };

  if (typeof body.scheduleItemId !== 'string' || !body.scheduleItemId) {
    return NextResponse.json(
      {
        ok: false,
        message: '삭제할 일정 ID를 확인하지 못했습니다.',
      },
      { status: 400 },
    );
  }

  try {
    await deleteWeddingPlanItem(body.scheduleItemId);

    revalidatePath('/wedding/plan');

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message:
          error instanceof Error
            ? error.message
            : '일정을 삭제하지 못했습니다.',
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const parsed = updateWeddingScheduleItemSchema.safeParse(
    await request.json(),
  );

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: '입력값을 확인해주세요.',
        errors: z.flattenError(parsed.error).fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const scheduleItem = await updateWeddingPlanItem(parsed.data);

    revalidatePath('/wedding/plan');

    return NextResponse.json({ ok: true, data: scheduleItem });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message:
          error instanceof Error
            ? error.message
            : '일정을 수정하지 못했습니다.',
      },
      { status: 500 },
    );
  }
}
