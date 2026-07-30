import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';

import { createVendorSchema } from '@repo/validator/wedding/vendors';

import {
  createWeddingVendor,
  getWeddingVendorsPageData,
} from '~/application/wedding/vendors';

export async function GET() {
  try {
    return NextResponse.json(await getWeddingVendorsPageData());
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : 'Vendors 데이터를 불러오지 못했습니다.',
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const parsed = createVendorSchema.safeParse(await request.json());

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
    await createWeddingVendor(parsed.data);

    revalidatePath('/wedding/vendors');
    revalidatePath('/wedding/budget');

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message:
          error instanceof Error
            ? error.message
            : '업체를 추가하지 못했습니다.',
      },
      { status: 500 },
    );
  }
}
