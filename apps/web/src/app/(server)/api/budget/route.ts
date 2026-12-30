import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';

import { budgetSchema } from '@repo/validator/household/budget';

import { getBudget, saveBudget } from '~/application/household/budget';

export async function GET() {
  try {
    return NextResponse.json(await getBudget());
  } catch {
    return NextResponse.json(
      { message: '예산 파일을 확인해주세요.' },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const parsed = budgetSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json(
      { message: '월예산 입력값을 확인해주세요.' },
      { status: 400 },
    );
  try {
    const saved = await saveBudget(parsed.data);
    revalidatePath('/settings/budget');
    revalidatePath('/ledger/shared');
    return NextResponse.json(saved);
  } catch {
    return NextResponse.json(
      { message: '월예산을 저장하지 못했습니다.' },
      { status: 500 },
    );
  }
}
