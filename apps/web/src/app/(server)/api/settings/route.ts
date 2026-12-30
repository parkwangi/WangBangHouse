import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

import { householdSettingsSchema } from '@repo/validator/household/settings';

import { updateSettings } from '~/application/household/settings';

export async function PUT(request: Request) {
  const parsed = householdSettingsSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return NextResponse.json(
      { message: '이름과 색상을 확인해주세요.' },
      { status: 400 },
    );
  try {
    const saved = await updateSettings(parsed.data);
    revalidatePath('/', 'layout');
    return NextResponse.json(saved);
  } catch {
    return NextResponse.json(
      { message: '설정을 저장하지 못했습니다.' },
      { status: 500 },
    );
  }
}
