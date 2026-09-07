import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';

import { updateWeddingSettingsSchema } from '@repo/validator/wedding/settings';

import {
  getWeddingSettingsPageData,
  saveWeddingSettings,
} from '~/application/wedding/settings';

export async function GET() {
  try {
    return NextResponse.json(await getWeddingSettingsPageData());
  } catch {
    return NextResponse.json(
      { message: 'Wedding 설정을 불러오지 못했습니다.' },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const parsed = updateWeddingSettingsSchema.safeParse(
    await request.json().catch(() => null),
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
    const data = await saveWeddingSettings(parsed.data);
    revalidatePath('/settings');
    revalidatePath('/wedding/dashboard');
    return NextResponse.json({ ok: true, data });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        message: 'Wedding 설정을 저장하지 못했습니다. 다시 시도해주세요.',
      },
      { status: 500 },
    );
  }
}
